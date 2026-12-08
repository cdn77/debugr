import {
  type Logger,
  type LogEntry,
  type HandlerPlugin,
  type TaskAwarePlugin,
  PluginKind,
  type PluginTaskContext,
  LogLevel,
} from '@debugr/core';
import type { ConsoleEntryFormatter } from '../formatters';

type SubtaskInfo = {
  task: string;
  subtask: number[];
  id: string;
  path: string[];
};

class TaskData {
  readonly entries: [LogEntry, SubtaskInfo][] = [];
  thresholdReached: boolean = false;

  private readonly root: TaskData;
  private readonly children: TaskData[] = [];

  static create(threshold: number, context: Omit<PluginTaskContext<TaskData>, 'data'>): TaskData {
    if (!context.parent) {
      return new TaskData(threshold, {
        task: context.id,
        subtask: [],
        id: '',
        path: [''],
      });
    }

    const id = context.path.join('.');
    const path = context.parent.data.info.path.concat(id);
    const task = new TaskData(
      threshold,
      { task: context.id, subtask: context.path, id, path },
      context.parent.data.root,
    );

    context.parent.data.children.push(task);
    return task;
  }

  private constructor(
    private readonly threshold: number,
    private readonly info: SubtaskInfo,
    root?: TaskData,
  ) {
    this.root = root ?? this;
  }

  get width(): number {
    return 1 + Math.max(0, ...this.children.map((child) => child.width));
  }

  add(entry: LogEntry): void {
    this.root.entries.push([entry, this.info]);

    if (entry.level >= this.threshold) {
      this.root.thresholdReached = true;
    }
  }
}

export class FingersCrossedConsoleHandler implements HandlerPlugin, TaskAwarePlugin<TaskData> {
  public readonly id = 'console';
  public readonly kind = PluginKind.Handler;

  constructor(
    private readonly logger: Logger,
    private readonly threshold: number,
    private readonly taskThreshold: number,
    private readonly formatter: ConsoleEntryFormatter,
    private readonly useWidget: boolean = true,
  ) {}

  beginTask(context: Omit<PluginTaskContext<TaskData>, 'data'>): TaskData {
    return TaskData.create(this.taskThreshold, context);
  }

  endTask(context: PluginTaskContext<TaskData>): void {
    if (!context.parent && context.data.thresholdReached) {
      this.flush(context.data);
    }
  }

  log(entry: LogEntry): void {
    const task = this.logger.getPluginContext('console') as PluginTaskContext<TaskData>;

    if (task) {
      task.data.add(entry);
    } else if (entry.level < LogLevel.ALL || entry.level >= this.threshold) {
      console.log(this.formatter.format(entry));
    }
  }

  flush(task: TaskData): void {
    if (this.useWidget) {
      for (const line of this.renderWidget(task)) {
        console.log(line);
      }
    } else {
      for (const [entry, info] of task.entries) {
        console.log(this.formatter.format(entry, info));
      }
    }
  }

  private *renderWidget(task: TaskData): Iterable<string> {
    yield ''; // ensure empty line before task report

    const lastTaskEntries: Map<string, LogEntry> = new Map();

    for (const [entry, info] of task.entries) {
      for (const path of info.path) {
        lastTaskEntries.set(path, entry);
      }
    }

    const slots: (string | null)[] = new Array(task.width).fill(null);

    for (const [entry, info] of task.entries) {
      yield* this.renderTaskStarts(slots, info.path);
      yield* this.renderEntry(slots, entry, info.id);
      yield* this.renderTaskEnds(slots, entry, info.path, lastTaskEntries);
    }
  }

  private *renderTaskStarts(slots: (string | null)[], path: string[]): Iterable<string> {
    for (let i = 0; i < path.length; ++i) {
      const id = path[i];
      let slotIdx = slots.indexOf(id);

      if (slotIdx >= 0) {
        continue;
      }

      slotIdx = slots.indexOf(null);
      slots[slotIdx] = id;
      const parentIdx = i > 0 ? slots.indexOf(path[i - 1]) : -1;

      yield slots
        .map((tid, idx) => {
          if (idx === parentIdx) {
            return '├─';
          } else if (tid === id) {
            return '╮ ';
          } else if (tid !== null) {
            return idx > parentIdx && idx < slotIdx ? '┼─' : '│ ';
          } else {
            return idx > parentIdx && idx < slotIdx ? '──' : '  ';
          }
        })
        .join('');
    }
  }

  private *renderEntry(
    slots: (string | null)[],
    entry: LogEntry,
    taskId: string,
  ): Iterable<string> {
    let found = false;
    const start = slots
      .map((tid) => {
        if (tid === taskId) {
          found = true;
          return '┝━';
        } else if (tid !== null) {
          return found ? '┿━' : '│ ';
        } else {
          return found ? '━━' : '  ';
        }
      })
      .join('');
    const padding = slots.map((tid) => (tid !== null ? '│ ' : '  ')).join('');
    const lines = this.formatter.format(entry).split(/\n/g);

    let first = true;
    for (const line of lines) {
      yield `${first ? start : padding} ${line}`;
      first = false;
    }
  }

  private *renderTaskEnds(
    slots: (string | null)[],
    entry: LogEntry,
    path: string[],
    taskEnds: Map<string, LogEntry>,
  ): Iterable<string> {
    for (let i = path.length - 1; i >= 0; --i) {
      const id = path[i];

      if (taskEnds.get(id) !== entry) {
        break;
      }

      const parentIdx = i > 0 ? slots.indexOf(path[i - 1]) : -1;
      const slotIdx = slots.indexOf(id);
      slots[slotIdx] = null;

      yield slots
        .map((tid, idx) => {
          if (idx === parentIdx) {
            return '├─';
          } else if (idx === slotIdx) {
            return '╯ ';
          } else if (tid !== null) {
            return idx > parentIdx && idx < slotIdx ? '┼─' : '│ ';
          } else {
            return idx > parentIdx && idx < slotIdx ? '──' : '  ';
          }
        })
        .join('');
    }
  }
}
