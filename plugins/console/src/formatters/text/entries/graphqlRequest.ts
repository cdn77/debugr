import { formatData, isEmpty } from '@debugr/core/utils';
import type { GraphqlRequestEntryData } from '@debugr/graphql-common';
import { AbstractConsoleFormatter } from './abstract';

export class GraphqlRequestConsoleFormatter extends AbstractConsoleFormatter<'graphql.request'> {
  public readonly id = 'debugr-console-formatter-graphql-request';
  public readonly entryType = 'graphql.request';

  public format({ type, document, variables: rawVariables }: GraphqlRequestEntryData): string {
    const variables = !isEmpty(rawVariables) ? rawVariables : undefined;

    return this.formatParts(
      `GraphQL ${type.replace(/^./, (c) => c.toUpperCase())}:`,
      document,
      variables && 'Variables:',
      variables && formatData(variables),
    );
  }
}
