import type { ElasticData, ElasticMapping } from '../types';

export const graphqlRequestMapping = {
  type: {
    type: 'keyword',
    normalizer: 'lowercase',
    ui: {
      label: 'Type',
      enum: [
        { value: 'query', label: 'Query' },
        { value: 'mutation', label: 'Mutation' },
        { value: 'subscription', label: 'Subscription' },
      ],
    },
  },
  operationName: {
    type: 'keyword',
    ui: {
      label: 'Operation Name',
    },
  },
  operations: {
    type: 'keyword',
    ui: {
      label: 'Operation',
    },
  },
  document: {
    type: 'text',
    ui: {
      label: 'Document',
    },
  },
} as const satisfies ElasticMapping;

export type GraphqlRequestMapping = typeof graphqlRequestMapping;
export type GraphqlRequestData = ElasticData<GraphqlRequestMapping> & {
  variables?: Record<string, any> | null;
};
