import { Client, type estypes } from '@elastic/elasticsearch';
import type { SearchFilter } from '#lib/common/search.ts';
import type { LogEntry } from '#lib/common/types.ts';
import type { ElasticIndexAnalyzer } from './index-analyzer.ts';
import { log } from './logger.ts';
import { entryFilterToQueryDSL, Filter } from './search.ts';

export type SearchResult = {
  taskId?: string;
  entries: LogEntry[];
};

export class Elastic {
  private readonly client: Client;
  private readonly entryTypePattern: RegExp;
  private destroyed = false;

  constructor(
    nodes: string[],
    username: string,
    password: string,
    private readonly indexPattern: string,
    private readonly analyzer: ElasticIndexAnalyzer,
  ) {
    this.client = new Client({
      nodes,
      auth: { username, password },
    });

    const pattern = RegExp.escape(this.indexPattern)
      .replace(/\\\*/g, '.*')
      .replace('\\{entryType\\}', '(.+)');
    this.entryTypePattern = new RegExp(`^${pattern}$`);
  }

  readonly getIndex = (entryType: string): string => {
    return this.indexPattern.replace('{entryType}', entryType);
  };

  getEntryType(index: string): string {
    const match = index.match(this.entryTypePattern);

    if (!match) {
      throw new Error(`Invalid index: ${index}`);
    }

    return match[1];
  }

  async authenticate(): Promise<string> {
    this.assertNotDestroyed();
    const response = await this.client.security.authenticate();
    return response.full_name ?? response.username;
  }

  /**
   * Returns a map of <entryType, cardinality>, with cardinality being
   * the count of entries of that entry type in the last week.
   * Only counts entries which have a task ID, because cardinalities
   * are only used when searching for tasks.
   */
  async getIndexCardinalities(): Promise<Map<string, number>> {
    this.assertNotDestroyed();

    const result = await this.client.search<
      never,
      { indices: estypes.AggregationsStringTermsAggregate }
    >({
      index: this.getIndex('*'),
      allow_no_indices: true,
      size: 0,
      query: {
        bool: {
          filter: [
            { range: { '@timestamp': { gte: Date.now() - 604_800_000 } } },
            { exists: { field: 'task' } },
          ],
        },
      },
      aggs: {
        indices: {
          terms: {
            field: '_index',
            size: 1000,
          },
        },
      },
    });

    if (!Array.isArray(result.aggregations?.indices.buckets)) {
      return new Map();
    }

    const cardinalities: Map<string, number> = new Map();

    for (const bucket of result.aggregations.indices.buckets) {
      if (typeof bucket.key !== 'string') {
        continue;
      }

      const entryType = this.getEntryType(bucket.key);
      const count = bucket.doc_count + (cardinalities.get(entryType) ?? 0);
      cardinalities.set(entryType, count);
    }

    return cardinalities;
  }

  async getTaskEntries(id: string): Promise<LogEntry[]> {
    this.assertNotDestroyed();

    return this.searchEntries('*', 'asc', 1000, {
      term: { task: id },
    });
  }

  async search(search: SearchFilter): Promise<SearchResult[]> {
    this.assertNotDestroyed();

    log('Elastic.search()');
    log(search);

    return search.entries.length === 1 || search.operator === 'or'
      ? this.searchAny(search)
      : this.searchAll(search);
  }

  private async searchAny({ entries, timeRange }: SearchFilter): Promise<SearchResult[]> {
    const results = await Promise.all(
      entries.map((filter) =>
        this.searchEntries(
          filter.entryType,
          'desc',
          100,
          entryFilterToQueryDSL(
            filter,
            Filter.datetime.between('@timestamp', timeRange.since, timeRange.until),
          ),
        ),
      ),
    );

    const merged =
      entries.length === 1
        ? results[0]
        : results
            .flat()
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, 100);

    return this.createSearchResult(merged);
  }

  private async searchAll(search: SearchFilter): Promise<SearchResult[]> {
    const cardinalities = await this.analyzer.getIndexCardinalities(
      this,
      search.entries.map((entry) => entry.entryType),
    );

    const filters = search.entries.toSorted((a, b) => {
      const ac = cardinalities.get(a.entryType) ?? 0;
      const bc = cardinalities.get(b.entryType) ?? 0;
      return ac - bc;
    });

    const timeRange = Filter.datetime.between(
      '@timestamp',
      search.timeRange.since,
      search.timeRange.until,
    );

    const entries: LogEntry[] = [];
    let tasks: Set<string> | undefined = undefined;

    for (const filter of filters) {
      const result = await this.searchEntries(
        filter.entryType,
        'desc',
        (tasks ? 2 * tasks.size : 100) * Math.min(3, cardinalities.get(filter.entryType) ?? 1),
        entryFilterToQueryDSL(
          filter,
          timeRange,
          tasks ? Filter.enum('task', [...tasks]) : Filter.exists('task'),
        ),
      );

      if (!result.length) {
        return [];
      }

      const resultTasks = new Set(result.map(({ task }) => task!));
      tasks = tasks ? tasks.intersection(resultTasks) : resultTasks;

      if (!tasks.size) {
        return [];
      }

      entries.push(...result);
    }

    return this.createSearchResult(entries, tasks);
  }

  private async searchEntries(
    entryType: string,
    order: 'asc' | 'desc',
    size: number,
    query: estypes.QueryDslQueryContainer,
  ): Promise<LogEntry[]> {
    log('Elastic.searchEntries()');
    log({ entryType, order, size, query });

    const result = await this.client.search({
      index: this.getIndex(entryType),
      allow_no_indices: true,
      _source: true,
      query,
      size,
      sort: {
        '@timestamp': order,
      },
    });

    return result.hits.hits.map(({ _index, _source }) => this.normalizeEntry(_index, _source));
  }

  private createSearchResult(entries: LogEntry[], tasks?: Set<string>): SearchResult[] {
    const taskResults: Map<string, SearchResult> = new Map(
      tasks && [...tasks].map((taskId) => [taskId, { taskId, entries: [] }]),
    );

    const results: SearchResult[] = [...taskResults.values()];

    for (const entry of entries) {
      if (entry.task === undefined) {
        results.push({
          entries: [entry],
        });

        continue;
      }

      let result = taskResults.get(entry.task);

      if (result || tasks) {
        result?.entries.push(entry);
        continue;
      }

      result = {
        taskId: entry.task,
        entries: [entry],
      };

      taskResults.set(entry.task, result);
      results.push(result);
    }

    results.sort((a, b) => b.entries[0].timestamp.getTime() - a.entries[0].timestamp.getTime());

    for (const result of results) {
      result.entries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }

    return results;
  }

  private normalizeEntry(
    index: string,
    { '@timestamp': ts, level, task, subtask, data, context }: any,
  ): LogEntry {
    return {
      timestamp: new Date(ts),
      level,
      task,
      subtask,
      type: this.getEntryType(index),
      data,
      context,
    };
  }

  async destroy(): Promise<void> {
    if (this.destroyed) {
      return;
    }

    this.destroyed = true;
    await this.client.close();
  }

  private assertNotDestroyed(): void {
    if (this.destroyed) {
      throw new Error('Client has been destroyed');
    }
  }
}
