import type { EntryType, EntryData, PluginInitializer } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import type { ElasticMapping, ElasticData } from '@debugr/elastic-common';
import { ElasticHandler } from './elasticHandler';
import type { ElasticTransformerPlugin } from './transformers';
import type { ElasticHandlerOptions, ElasticHandlerOptionsWithContext } from './types';

export * from '@debugr/elastic-common';

export type { ElasticHandler } from './elasticHandler';
export * from './elasticIndex';
export * from './transformers';
export * from './types';

export function elasticHandler(
  options: ElasticHandlerOptions,
): PluginInitializer<ElasticHandler<never>>;
export function elasticHandler<ContextMapping extends ElasticMapping>(
  options: ElasticHandlerOptionsWithContext<ContextMapping>,
): PluginInitializer<ElasticHandler<ContextMapping>>;
export function elasticHandler(
  options: ElasticHandlerOptions | ElasticHandlerOptionsWithContext<any>,
): PluginInitializer<ElasticHandler<any>> {
  return (logger, pluginManager) => new ElasticHandler(logger, pluginManager, options);
}

export function elasticMapping<Type extends EntryType, Mapping extends ElasticMapping>(
  type: Type,
  mapping: Mapping,
): EntryData<Type> extends ElasticData<Mapping> ? PluginInitializer : never;
export function elasticMapping<Type extends EntryType, Mapping extends ElasticMapping>(
  type: Type,
  mapping: Mapping,
  transform: (data: EntryData<Type>) => ElasticData<Mapping>,
): PluginInitializer;
export function elasticMapping<Type extends EntryType, Mapping extends ElasticMapping>(
  type: Type,
  mapping: Mapping,
  transform?: (data: EntryData<Type>) => ElasticData<Mapping>,
): PluginInitializer {
  return () =>
    new (class implements ElasticTransformerPlugin<Type, Mapping> {
      readonly id = `debugr-elastic-mapping-${type}`;
      readonly kind = PluginKind.Formatter;
      readonly entryType = type;
      readonly targetHandler = 'elastic';

      getMapping(): Mapping {
        return mapping;
      }

      transform(data: EntryData<Type>): ElasticData<Mapping> {
        return transform ? transform(data) : (data as ElasticData<Mapping>);
      }
    })();
}
