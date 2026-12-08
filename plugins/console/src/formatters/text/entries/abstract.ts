import type { EntryType, EntryData } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import { cleanUpStackTrace, indent } from '@debugr/core/utils';
import type { ConsoleStyle } from '../types';
import type { ConsoleFormatterPlugin } from './types';

export abstract class AbstractConsoleFormatter<
  T extends EntryType,
> implements ConsoleFormatterPlugin<T> {
  public abstract readonly id: string;
  public readonly kind = PluginKind.Formatter;
  public abstract readonly entryType: T;
  public readonly targetHandler = 'console';

  public abstract format(data: EntryData<T>, style: ConsoleStyle): string;

  public formatError(error: Error, style: ConsoleStyle): string {
    return this.formatParts(
      `${style.red(error.name)}: ${error.message}`,
      error.stack && style.dim(indent(cleanUpStackTrace(error.stack))),
    );
  }

  protected formatParts(separator: string, parts: any[]): string;
  protected formatParts(...parts: any[]): string;
  protected formatParts(...parts: any[]): string {
    const [separator, partz] =
      parts.length === 2 && typeof parts[0] === 'string' && Array.isArray(parts[1])
        ? parts
        : ['\n', parts];

    return partz.filter((p: any) => typeof p === 'string' && p.length > 0).join(separator);
  }
}
