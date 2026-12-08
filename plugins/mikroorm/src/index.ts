import type { PluginInitializer } from '@debugr/core';
import { defaultLevelMap, defaultNamespaceMap } from './defaults';
import { MikroORMCollector } from './mikroormCollector';
import type { MikroORMPluginOptions } from './types';

export type { MikroORMCollector } from './mikroormCollector';
export * from './types';

export function mikroOrmCollector({
  namespaces = {},
  levels = {},
}: MikroORMPluginOptions = {}): PluginInitializer<MikroORMCollector> {
  return (logger) =>
    new MikroORMCollector(
      logger,
      { ...defaultNamespaceMap, ...namespaces },
      { ...defaultLevelMap, ...levels },
    );
}
