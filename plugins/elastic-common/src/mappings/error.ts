import type { ElasticData, ElasticMapping } from '../types';

export const errorMapping = {
  message: {
    type: 'text',
    ui: {
      label: 'Message',
    },
  },
  code: {
    type: 'keyword',
    ui: {
      label: 'Code',
    },
  },
  stack: {
    type: 'text',
    ui: {
      label: 'Stack Trace',
    },
  },
} as const satisfies ElasticMapping;

export type ErrorMapping = typeof errorMapping;
export type ErrorData = ElasticData<ErrorMapping>;
