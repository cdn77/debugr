import type { LogEntry } from '@debugr/core';

declare module '@debugr/core' {
  export interface EntryTypes {
    'graphql.request': GraphqlRequestEntryData;
  }
}

export type GraphqlRequestEntryData = {
  type: 'query' | 'mutation' | 'subscription';
  operationName?: string;
  operations: string[];
  document: string;
  variables?: Record<string, any>;
};

export type GraphqlRequestLogEntry = LogEntry<'graphql.request'>;
