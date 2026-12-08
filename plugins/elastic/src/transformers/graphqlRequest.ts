import { PluginKind } from '@debugr/core';
import { isEmpty, killRecursion } from '@debugr/core/utils';
import {
  type GraphqlRequestData,
  type GraphqlRequestMapping,
  graphqlRequestMapping,
} from '@debugr/elastic-common';
import type { GraphqlRequestEntryData } from '@debugr/graphql-common';
import type { ElasticTransformerPlugin } from './types';

export class GraphqlRequestElasticTransformer implements ElasticTransformerPlugin<
  'graphql.request',
  GraphqlRequestMapping
> {
  readonly id = 'debugr-elastic-transformer-graphql-request';
  readonly kind = PluginKind.Formatter;
  readonly targetHandler = 'elastic';
  readonly entryType = 'graphql.request';

  transform({
    type,
    operationName,
    operations,
    document,
    variables,
  }: GraphqlRequestEntryData): GraphqlRequestData {
    return {
      type,
      operationName,
      operations,
      document,
      variables: !isEmpty(variables) ? killRecursion(variables) : undefined,
    };
  }

  getMapping(): GraphqlRequestMapping {
    return graphqlRequestMapping;
  }
}
