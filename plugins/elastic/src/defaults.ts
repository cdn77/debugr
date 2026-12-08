import type { EntryType } from '@debugr/core';
import {
  type ElasticTransformerPlugin,
  GraphqlRequestElasticTransformer,
  HttpRequestElasticTransformer,
  HttpResponseElasticTransformer,
  SqlQueryElasticTransformer,
} from './transformers';
import type { IndexFormatterFn } from './types';

export const defaultTransformerMap: Partial<
  Record<EntryType, () => ElasticTransformerPlugin<any, any>>
> = {
  'graphql.request': () => new GraphqlRequestElasticTransformer(),
  'http.request': () => new HttpRequestElasticTransformer(),
  'http.response': () => new HttpResponseElasticTransformer(),
  'sql.query': () => new SqlQueryElasticTransformer(),
};

export function createDefaultIndexFormatter(indexFormat: string): IndexFormatterFn {
  if (!indexFormat.includes('{entryType}')) {
    throw new Error(`Invalid index name format: must include the '{entryType}' placeholder`);
  }

  return (entryType) => indexFormat.replace('{entryType}', entryType);
}
