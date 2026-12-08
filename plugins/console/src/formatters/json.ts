import type { LogEntry } from '@debugr/core';
import { killRecursion } from '@debugr/core/utils';
import type { ConsoleEntryFormatter, TaskInfo } from './types';

export class ConsoleJsonFormatter implements ConsoleEntryFormatter {
  format(entry: LogEntry, task?: TaskInfo): string {
    return JSON.stringify({
      ...(task ?? {}),
      ...killRecursion(entry),
    });
  }
}
