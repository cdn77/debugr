import type { EntryType, LogEntry } from '@debugr/core';
import type { ElasticMapping, ElasticData } from '@debugr/elastic-common';
import { createEntryMapping } from '@debugr/elastic-common';
import type { Client as ElasticClient } from '@elastic/elasticsearch';
import type { ElasticTransformerPlugin } from './transformers';

export class ElasticIndex<
  ContextMapping extends ElasticMapping = any,
  DataMapping extends ElasticMapping = any,
  T extends EntryType = any,
> {
  private indexCheck?: PromiseWithResolvers<void>;

  constructor(
    private readonly client: ElasticClient,
    private readonly transformer: ElasticTransformerPlugin<T, DataMapping>,
    private readonly indexName: string,
    private readonly contextMapping: ContextMapping,
  ) {}

  async put(
    entry: LogEntry<T>,
    task?: string,
    subtask?: number[],
    context?: ElasticData<ContextMapping>,
  ): Promise<void> {
    await this.ensureIndexExists();

    await this.client.index({
      index: this.indexName,
      document: {
        '@timestamp': entry.ts.getTime(),
        task,
        subtask,
        level: entry.level,
        context,
        data: this.transformer.transform(entry.data),
      },
    });
  }

  private async ensureIndexExists(): Promise<void> {
    if (this.indexCheck) {
      return this.indexCheck.promise;
    }

    this.indexCheck = Promise.withResolvers();

    try {
      await this.client.indices.create({
        index: this.indexName,
        settings: {
          mode: 'logsdb',
          sort: {
            field: ['@timestamp'],
            order: ['ASC'],
            mode: ['MIN'],
            missing: ['_first'],
          },
        },
        mappings: {
          _source: {
            mode: 'stored',
          },
          properties: cleanupUiOptions(
            createEntryMapping(this.contextMapping, this.transformer.getMapping()),
          ),
          dynamic: false,
        },
      });
    } catch (e: any) {
      const rootCause = e.meta?.body?.error?.root_cause?.[0]?.type;

      if (rootCause !== 'resource_already_exists_exception') {
        throw e;
      }
    }

    this.indexCheck.resolve();
  }
}

function cleanupUiOptions(mapping: ElasticMapping): ElasticMapping {
  const cleaned: ElasticMapping = {};

  for (const [property, { ui: _, properties, ...rest }] of Object.entries(mapping) as [
    string,
    any,
  ][]) {
    cleaned[property] = {
      ...rest,
      properties: properties && cleanupUiOptions(properties),
    };
  }

  return cleaned;
}
