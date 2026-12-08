import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';
import type { CollectorPlugin, Logger } from '@debugr/core';
import { LogLevel, PluginKind } from '@debugr/core';
import { minifyGraphql } from '@debugr/graphql-common';
import { Kind } from 'graphql/language';
import type { ApolloCollectorOptions } from './types';

export class ApolloCollector implements CollectorPlugin, ApolloServerPlugin {
  public readonly id = 'apollo';
  public readonly kind = PluginKind.Collector;
  public readonly entryTypes = ['graphql.request' as const];

  public constructor(
    private readonly logger: Logger,
    private readonly options: ApolloCollectorOptions = {},
  ) {}

  public requestDidStart = async (): Promise<GraphQLRequestListener<any>> => {
    return {
      didResolveOperation: async (ctx): Promise<void> => {
        if (!ctx.operation || !ctx.request.query) {
          return;
        }

        if (ctx.request.query) {
          void this.logger.add('graphql.request', this.options.level ?? LogLevel.INFO, {
            type: ctx.operation.operation,
            operationName: ctx.operationName ?? undefined,
            operations: ctx.operation.selectionSet.selections
              .filter((node) => node.kind === Kind.FIELD)
              .map((node) => node.name.value),
            document: minifyGraphql(ctx.request.query),
            variables: ctx.request.variables,
          });
        }
      },
      didEncounterErrors: async ({ errors }): Promise<void> => {
        for (const err of errors) {
          this.logger.log(this.options.errorLevel ?? LogLevel.ERROR, err.originalError ?? err);
        }
      },
    };
  };
}
