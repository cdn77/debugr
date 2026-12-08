import type { PluginInitializer } from '@debugr/core';
import { ExpressCollector } from './expressCollector';
import type { ExpressCollectorOptions } from './types';
import { normalizeOptions } from './utils';

export type { ExpressCollector } from './expressCollector';
export type { ExpressCollectorOptions } from './types';

export function expressCollector(
  options?: ExpressCollectorOptions,
): PluginInitializer<ExpressCollector> {
  return (logger) => new ExpressCollector(logger, normalizeOptions(options));
}
