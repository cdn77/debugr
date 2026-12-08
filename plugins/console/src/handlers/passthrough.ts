import { type HandlerPlugin, type LogEntry, LogLevel, PluginKind, type Logger } from '@debugr/core';
import type { ConsoleEntryFormatter, TaskInfo } from '../formatters';

export class PassthroughConsoleHandler implements HandlerPlugin {
  public readonly id = 'console';
  public readonly kind = PluginKind.Handler;

  constructor(
    private readonly logger: Logger,
    private readonly threshold: number,
    private readonly formatter: ConsoleEntryFormatter,
  ) {}

  public log(entry: LogEntry): void {
    if (entry.level < LogLevel.ALL || entry.level >= this.threshold) {
      console.log(this.formatter.format(entry, this.getTaskInfo()));
    }
  }

  private getTaskInfo(): TaskInfo | undefined {
    const task = this.logger.getPluginContext('console');

    if (!task) {
      return undefined;
    }

    return {
      task: task.id,
      subtask: task.path,
    };
  }
}
