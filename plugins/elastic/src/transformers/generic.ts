import type { GenericEntryData } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import { isEmpty, killRecursion } from '@debugr/core/utils';
import { genericMapping, type GenericMapping, type GenericData } from '@debugr/elastic-common';
import { type ElasticTransformerPlugin, transformError } from './types';

export class GenericElasticTransformer implements ElasticTransformerPlugin<
  'generic',
  GenericMapping
> {
  readonly id = 'debugr-elastic-transformer-generic';
  readonly kind = PluginKind.Formatter;
  readonly targetHandler = 'elastic';
  readonly entryType = 'generic';

  transform({ message, error, data }: GenericEntryData): GenericData {
    return {
      message: message,
      error: transformError(error),
      data: !isEmpty(data) ? killRecursion(data) : undefined,
    };
  }

  getMapping(): GenericMapping {
    return genericMapping;
  }
}
