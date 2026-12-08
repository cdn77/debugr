import type { PluginInitializer } from '@debugr/core';
import { ApolloCollector } from './apolloCollector';
import type { ApolloCollectorOptions } from './types';

export type { ApolloCollector } from './apolloCollector';
export * from './types';

export function apolloCollector(
  options: ApolloCollectorOptions,
): PluginInitializer<ApolloCollector> {
  return (logger) => new ApolloCollector(logger, options);
}
