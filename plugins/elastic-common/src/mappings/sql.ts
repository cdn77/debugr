import type { ElasticData, ElasticMapping } from '../types';

export const sqlQueryMapping = {
  query: {
    type: 'text',
    ui: {
      label: 'Query',
    },
  },
  affectedRows: {
    type: 'integer',
    ui: {
      label: 'Affected Rows',
    },
  },
  rows: {
    type: 'integer',
    ui: {
      label: 'Matched Rows',
    },
  },
  time: {
    type: 'float',
    ui: {
      label: 'Time',
    },
  },
} as const satisfies ElasticMapping;

export type SqlQueryMapping = typeof sqlQueryMapping;
export type SqlQueryData = ElasticData<SqlQueryMapping> & {
  parameters?: any[] | null;
};
