import type { EntryType, FormatterPlugin, EntryData } from '@debugr/core';
import { isFormatterPlugin, type Plugin } from '@debugr/core';
import { cleanUpStackTrace } from '@debugr/core/utils';
import type { ElasticData, ElasticMapping, ErrorData } from '@debugr/elastic-common';

export interface ElasticTransformerPlugin<
  T extends EntryType,
  Mapping extends ElasticMapping,
> extends FormatterPlugin<T> {
  readonly targetHandler: 'elastic';
  getMapping(): Mapping;
  transform(data: EntryData<T>): ElasticData<Mapping>;
}

export function isElasticTransformer(plugin: Plugin): plugin is ElasticTransformerPlugin<any, any> {
  return isFormatterPlugin(plugin) && plugin.targetHandler === 'elastic';
}

export function transformError(e?: Error | null): ErrorData | undefined {
  if (!e) {
    return undefined;
  }

  const name = e.name === 'Error' ? e.constructor.name : e.name;
  const message = `${name}: ${e.message}`;
  const code = 'code' in e && typeof e.code === 'string' ? e.code : undefined;
  const stack = cleanUpStackTrace(e.stack);
  return { message, code, stack };
}
