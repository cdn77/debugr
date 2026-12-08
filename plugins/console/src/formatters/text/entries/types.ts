import type { EntryType, FormatterPlugin, EntryData, Plugin } from '@debugr/core';
import { isFormatterPlugin } from '@debugr/core';
import type { ConsoleStyle } from '../types';

export interface ConsoleFormatterPlugin<T extends EntryType = any> extends FormatterPlugin<T> {
  readonly targetHandler: 'console';
  format(data: EntryData<T>, style: ConsoleStyle): string;
}

export function isConsoleFormatter(plugin: Plugin): plugin is ConsoleFormatterPlugin {
  return isFormatterPlugin(plugin) && plugin.targetHandler === 'console';
}
