import type { PluginInitializer } from '@debugr/core';
import { InsanerCollector } from './insanerCollector';
import type { InsanerCollectorOptions } from './types';
import { normalizeOptions } from './utils';

export type { InsanerCollector } from './insanerCollector';
export type { InsanerCollectorOptions } from './types';

export function insanerCollector(
  options?: InsanerCollectorOptions,
): PluginInitializer<InsanerCollector> {
  return (logger) => new InsanerCollector(logger, normalizeOptions(options));
}
