import type { ElasticData, ElasticMapping } from '../types';
import { errorMapping } from './error';

export const genericMapping = {
  message: {
    type: 'text',
    ui: {
      label: 'Message',
    },
  },
  error: {
    type: 'object',
    properties: errorMapping,
    dynamic: false,
    ui: {
      label: 'Error',
    },
  },
} as const satisfies ElasticMapping;

export type GenericMapping = typeof genericMapping;
export type GenericData = ElasticData<GenericMapping> & {
  data?: Record<string, any> | null;
};
