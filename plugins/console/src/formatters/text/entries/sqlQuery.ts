import { formatData, isEmpty } from '@debugr/core/utils';
import type { SqlQueryEntryData } from '@debugr/sql-common';
import type { ConsoleStyle } from '../types';
import { AbstractConsoleFormatter } from './abstract';

export class SqlQueryConsoleFormatter extends AbstractConsoleFormatter<'sql.query'> {
  public readonly id = 'debugr-console-formatter-sql-query';
  public readonly entryType = 'sql.query';

  private readonly formatQuery: QueryFormatter;

  public constructor() {
    super();
    this.formatQuery = createQueryFormatter();
  }

  public format(
    { query, time, rows, affectedRows, parameters: rawParams }: SqlQueryEntryData,
    style: ConsoleStyle,
  ): string {
    const parameters = (Array.isArray(rawParams) ? rawParams.length : !isEmpty(rawParams))
      ? rawParams
      : undefined;

    const details = this.formatParts(' | ', [
      typeof time === 'number' && `time: ${formatQueryTime(time)}`,
      typeof affectedRows === 'number' && `${affectedRows} rows affected`,
      typeof rows === 'number' && `${rows} rows`,
    ]);

    return this.formatParts(
      style.dim(this.formatQuery(query)),
      parameters && style.dim(`Parameters:\n${formatData(parameters)}`),
      details && style.dim(`(${details})`),
    );
  }
}

export type QueryFormatter = (query: string) => string;

function createQueryFormatter(): QueryFormatter {
  try {
    // oxlint-disable-next-line typescript/no-require-imports
    const { format } = require('@sqltools/formatter');
    return (query) => format(query, { language: 'sql', reservedWordCase: 'upper' });
  } catch {
    return (query) => query;
  }
}

function formatQueryTime(ms: number, html: boolean = false): string {
  const value = ms > 1000 ? ms / 1000 : ms;
  const unit = ms > 1000 ? 's' : 'ms';
  const [p, s] = html ? ['<strong>', '</strong>'] : ['', ''];
  return `${p}${value.toFixed(2)}${s} ${unit}`;
}
