import type { ElasticData, ElasticMapping, NumericEnumOption } from '../types';

export function createEntryMapping<
  ContextMapping extends ElasticMapping,
  DataMapping extends ElasticMapping,
>(context: ContextMapping, data: DataMapping, logLevels?: NumericEnumOption[]) {
  return {
    '@timestamp': {
      type: 'date',
      ui: {
        label: 'Timestamp',
      },
    },
    task: {
      type: 'keyword',
      ui: {
        label: 'Task',
      },
    },
    level: {
      type: 'short',
      ui: {
        label: 'Level',
        enum: logLevels,
      },
    },
    context: {
      type: 'object',
      properties: context,
      dynamic: false,
      ui: {
        label: 'Context',
      },
    },
    data: {
      type: 'object',
      properties: data,
      dynamic: false,
      ui: {
        label: 'Data',
      },
    },
  } as const satisfies ElasticMapping;
}

export type EntryMapping<
  ContextMapping extends ElasticMapping,
  DataMapping extends ElasticMapping,
> = ReturnType<typeof createEntryMapping<ContextMapping, DataMapping>>;

export type EntryData<
  ContextMapping extends ElasticMapping,
  DataMapping extends ElasticMapping,
> = ElasticData<EntryMapping<ContextMapping, DataMapping>>;
