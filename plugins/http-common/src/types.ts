import type { LogEntry } from '@debugr/core';

declare module '@debugr/core' {
  export interface EntryTypes {
    'http.request': HttpRequestEntryData;
    'http.response': HttpResponseEntryData;
  }
}

export interface HttpHeaders {
  [header: string]: number | string | string[] | undefined;
}

export type HttpRequestEntryData = {
  method: string;
  uri: string;
  headers?: HttpHeaders;
  ip?: string;
};

export type HttpResponseEntryData = {
  status: number;
  headers?: HttpHeaders;
};

export type HttpRequestLogEntry = LogEntry<'http.request'>;
export type HttpResponseLogEntry = LogEntry<'http.response'>;

export type HeaderFilter = (headers: HttpHeaders) => HttpHeaders;
