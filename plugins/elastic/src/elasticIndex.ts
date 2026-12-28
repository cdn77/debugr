import type { EntryType, LogEntry } from '@debugr/core';
import type { ElasticMapping, ElasticData } from '@debugr/elastic-common';
import { createEntryMapping } from '@debugr/elastic-common';
import type { Client as ElasticClient, estypes } from '@elastic/elasticsearch';
import type { ElasticTransformerPlugin } from './transformers';
import { lazy, type SemVer } from './utils';

export class ElasticIndex<
  ContextMapping extends ElasticMapping = any,
  DataMapping extends ElasticMapping = any,
  T extends EntryType = any,
> {
  private readonly indexCheck: PromiseLike<void>;

  constructor(
    private readonly client: ElasticClient,
    private readonly version: PromiseLike<SemVer>,
    private readonly transformer: ElasticTransformerPlugin<T, DataMapping>,
    private readonly getIndexName: () => string,
    private readonly contextMapping: ContextMapping,
  ) {
    this.indexCheck = lazy(this.getIndexName, this.ensureIndexExists);
  }

  async put(
    entry: LogEntry<T>,
    task?: string,
    subtask?: number[],
    context?: ElasticData<ContextMapping>,
  ): Promise<void> {
    await this.indexCheck;

    await this.client.index({
      index: this.getIndexName(),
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

  private readonly ensureIndexExists = async (index: string): Promise<void> => {
    const version = await this.version;
    const mode: estypes.IndicesIndexSettings = version.gte('8.17') ? { mode: 'logsdb' } : {};
    const mapping: estypes.IndicesIndexSettings = version.gte('9.0')
      ? { mapping: { source: { mode: 'stored' } } }
      : {};
    const _source: estypes.MappingTypeMapping =
      !version.gte('8.0') || version.gte('9.0') ? {} : { _source: { mode: 'stored' } };

    try {
      await this.client.indices.create({
        index,
        settings: {
          ...mode,
          ...mapping,
          sort: {
            field: ['@timestamp'],
            order: ['ASC'],
            mode: ['MIN'],
            missing: ['_first'],
          },
        },
        mappings: {
          ..._source,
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
  };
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
