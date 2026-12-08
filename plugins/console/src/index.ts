import type { EntryData, EntryType, PluginInitializer } from '@debugr/core';
import { LogLevel, PluginKind } from '@debugr/core';
import {
  type ConsoleFormatterPlugin,
  type ConsoleStyle,
  ConsoleJsonFormatter,
  ConsoleTextFormatter,
} from './formatters';
import { FingersCrossedConsoleHandler, PassthroughConsoleHandler } from './handlers';
import type { ConsoleHandler, ConsoleHandlerOptions } from './types';

export type { FingersCrossedConsoleHandler, PassthroughConsoleHandler } from './handlers';
export * from './formatters';
export * from './types';

export const console = {
  handler,
  formatter,
};

function handler(options: ConsoleHandlerOptions = {}): PluginInitializer<ConsoleHandler> {
  return (logger, pluginManager) => {
    const formatter =
      options.format !== 'json'
        ? new ConsoleTextFormatter(
            pluginManager,
            options.levelMap,
            options.colorMap,
            options.colors,
            options.timestamp ?? (options.taskThreshold !== undefined ? 'time' : 'full'),
          )
        : new ConsoleJsonFormatter();

    const threshold = options.threshold ?? LogLevel.INFO;

    return options.taskThreshold !== undefined
      ? new FingersCrossedConsoleHandler(
          logger,
          threshold,
          options.taskThreshold,
          formatter,
          options.format !== 'json',
        )
      : new PassthroughConsoleHandler(logger, threshold, formatter);
  };
}

function formatter<Type extends EntryType>(
  type: Type,
  format: (data: EntryData<Type>, style: ConsoleStyle) => string,
): PluginInitializer<ConsoleFormatterPlugin<Type>> {
  return () =>
    new (class implements ConsoleFormatterPlugin<Type> {
      readonly id = `debugr-console-formatter-${type}`;
      readonly kind = PluginKind.Formatter;
      readonly entryType = type;
      readonly targetHandler = 'console';
      readonly format = format;
    })();
}
