import type { LogEntry } from '@debugr/core';

declare module '@debugr/core' {
  export interface EntryTypes {
    'sql.query': SqlQueryEntryData;
  }
}

export type SqlQueryEntryData = {
  query: string;
  parameters?: any[];
  time?: number;
  affectedRows?: number;
  rows?: number;
};

export type SqlQueryLogEntry = LogEntry<'sql.query'>;
