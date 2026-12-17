import type { PluginInitializer } from '@debugr/core';
import { defaultLevelMap, namespaceMapWithDefaults } from './defaults';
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
      namespaceMapWithDefaults(namespaces),
      { ...defaultLevelMap, ...levels },
    );
}
