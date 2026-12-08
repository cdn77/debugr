import { type EntryType, LogLevel } from '@debugr/core';
import {
  type ConsoleFormatterPlugin,
  GraphqlRequestConsoleFormatter,
  HttpRequestConsoleFormatter,
  HttpResponseConsoleFormatter,
  SqlQueryConsoleFormatter,
} from './entries';
import type { ConsoleStyleName, ConsoleTimestampFormatter } from './types';

import '@debugr/graphql-common';
import '@debugr/http-common';
import '@debugr/sql-common';

export const defaultLevelMap: Record<number, string> = {
  [LogLevel.TRACE]: 'cc',
  [LogLevel.DEBUG]: 'dd',
  [LogLevel.INFO]: 'ii',
  [LogLevel.WARNING]: 'WW',
  [LogLevel.ERROR]: 'EE',
  [LogLevel.FATAL]: 'FF',
  [LogLevel.INTERNAL]: 'ii',
};

export const defaultColorMap: Record<number, ConsoleStyleName> = {
  [LogLevel.TRACE]: 'dim',
  [LogLevel.DEBUG]: 'dim',
  [LogLevel.INFO]: 'none',
  [LogLevel.WARNING]: 'yellow',
  [LogLevel.ERROR]: 'red',
  [LogLevel.FATAL]: 'red',
  [LogLevel.INTERNAL]: 'magenta',
};

export const defaultFormatters: Partial<Record<EntryType, () => ConsoleFormatterPlugin>> = {
  'graphql.request': () => new GraphqlRequestConsoleFormatter(),
  'http.request': () => new HttpRequestConsoleFormatter(),
  'http.response': () => new HttpResponseConsoleFormatter(),
  'sql.query': () => new SqlQueryConsoleFormatter(),
};

export const timestampFormatters = {
  full: (ts) => ts.toISOString().replace(/^(.+)T(.+)Z$/, '$1 $2'),
  time: (ts) => ts.toISOString().replace(/^.+T(.+)Z$/, '$1'),
} satisfies Record<string, ConsoleTimestampFormatter>;

export type ConsoleTimestampPreset = keyof typeof timestampFormatters;
