import type { GenericEntryData } from '@debugr/core';
import { formatData, isEmpty } from '@debugr/core/utils';
import type { ConsoleStyle } from '../types';
import { AbstractConsoleFormatter } from './abstract';

export class GenericConsoleFormatter extends AbstractConsoleFormatter<'generic'> {
  public readonly id = 'debugr-console-formatter-generic';
  public readonly entryType = 'generic';

  public format({ message, error, data: rawData }: GenericEntryData, style: ConsoleStyle): string {
    const data = !isEmpty(rawData) ? rawData : undefined;

    return this.formatParts(
      message,
      data && !message && 'Data:',
      data && style.dim(formatData(data)),
      error && this.formatError(error, style),
    );
  }
}
