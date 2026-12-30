import {
  genericMapping,
  graphqlRequestMapping,
  httpRequestMapping,
  httpResponseMapping,
  sqlQueryMapping,
} from '@debugr/elastic-common';
import type { EntryTypeDefinition } from './config.ts';
import { LogLevel } from './types.ts';

export const builtinEntryTypes: Record<string, EntryTypeDefinition> = {
  generic: {
    label: 'Generic entry',
    mappings: genericMapping,
  },
  'graphql.request': {
    label: 'GraphQL request',
    mappings: graphqlRequestMapping,
  },
  'http.request': {
    label: 'HTTP request',
    mappings: httpRequestMapping,
  },
  'http.response': {
    label: 'HTTP response',
    mappings: httpResponseMapping,
  },
  'sql.query': {
    label: 'SQL query',
    mappings: sqlQueryMapping,
  },
};

export const builtinLevels: Record<string, LogLevel> = {
  Internal: LogLevel.INTERNAL,
  All: LogLevel.ALL,
  Trace: LogLevel.TRACE,
  Debug: LogLevel.DEBUG,
  Info: LogLevel.INFO,
  Warning: LogLevel.WARNING,
  Error: LogLevel.ERROR,
  Fatal: LogLevel.FATAL,
};
