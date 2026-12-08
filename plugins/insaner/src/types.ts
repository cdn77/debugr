import type { HeaderFilter } from '@debugr/http-common';

export type InsanerCollectorOptions = {
  level?: number;
  errorLevel?: number;
  uncaughtLevel?: number;
  e4xx?: boolean;
  excludeHeaders?: string[];
  request?: {
    excludeHeaders?: string[];
  };
  response?: {
    excludeHeaders?: string[];
  };
};

export type NormalizedOptions = {
  level: number;
  errorLevel: number;
  uncaughtLevel: number;
  e4xx: boolean;
  request: {
    filterHeaders: HeaderFilter;
  };
  response: {
    filterHeaders: HeaderFilter;
  };
};
