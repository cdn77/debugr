import type { LogEntry } from '@debugr/core';

export type TaskInfo = {
  task: string;
  subtask: number[];
};

export interface ConsoleEntryFormatter {
  format(entry: LogEntry, task?: TaskInfo): string;
}
