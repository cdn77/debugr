import { PluginKind } from '@debugr/core';
import { killRecursion } from '@debugr/core/utils';
import { type SqlQueryData, type SqlQueryMapping, sqlQueryMapping } from '@debugr/elastic-common';
import type { SqlQueryEntryData } from '@debugr/sql-common';
import type { ElasticTransformerPlugin } from './types';

export class SqlQueryElasticTransformer implements ElasticTransformerPlugin<
  'sql.query',
  SqlQueryMapping
> {
  public readonly id = 'debugr-elastic-transformer-sql-query';
  readonly kind = PluginKind.Formatter;
  readonly targetHandler = 'elastic';
  public readonly entryType = 'sql.query';

  transform({ query, affectedRows, rows, time, parameters }: SqlQueryEntryData): SqlQueryData {
    return {
      query,
      affectedRows,
      rows,
      time,
      parameters: parameters?.length ? killRecursion(parameters) : undefined,
    };
  }

  getMapping(): SqlQueryMapping {
    return sqlQueryMapping;
  }
}
