<script module lang="ts">
  import type { LogEntry } from '#lib/common/types.ts';
  import type { ContextValueChange } from './context-change.svelte';
  import { EntryTaskState } from './entry-tasks.svelte';
  import { TaskState, type TaskStateInfo } from './task-change.svelte';

  export type TaskReportProps = {
    entries: LogEntry[];
    sparse?: boolean;
  };

  type EntryInfo = {
    previousTimestamp?: Date;
    tasks?: EntryTaskState[];
  };

  type ReportEntry =
    | { entry: LogEntry; info: EntryInfo; tasks?: undefined; context?: undefined }
    | { entry?: undefined; info?: undefined; tasks: TaskStateInfo[]; context?: undefined }
    | {
        entry?: undefined;
        info: EntryInfo;
        tasks?: undefined;
        context: ContextValueChange<any>[];
      };

  function prepareReport(entries: LogEntry[], withContext?: boolean): ReportEntry[] {
    const entryTasks: Map<LogEntry, string> = new Map();
    const firstTaskEntries: Map<string, LogEntry> = new Map();
    const lastTaskEntries: Map<string, LogEntry> = new Map();

    for (const entry of entries) {
      if (!entry.subtask?.length) {
        continue;
      }

      const taskId = entry.subtask.join('.');
      entryTasks.set(entry, taskId);
      lastTaskEntries.set(taskId, entry);

      if (!firstTaskEntries.has(taskId)) {
        firstTaskEntries.set(taskId, entry);
      }
    }

    const report: ReportEntry[] = [];
    const taskIds: string[] = [...firstTaskEntries.keys()];
    const taskStates: EntryTaskState[] = taskIds.map(() => EntryTaskState.None);
    const previousTaskEntries: Map<string, LogEntry> = new Map();
    let previousContext: Record<string, any> = {};

    for (const entry of entries) {
      const taskId = entryTasks.get(entry);
      const taskIdx = taskId !== undefined ? taskIds.indexOf(taskId) : -1;
      const parentId = taskId?.replace(/(?:^|\.)[^.]+$/, '') ?? '';
      const parentIdx = taskIds.indexOf(parentId);
      const previousEntry =
        previousTaskEntries.get(taskId ?? '') ?? previousTaskEntries.get(parentId);
      const contextChanges = withContext && getContextChanges(previousContext, entry.context);

      previousTaskEntries.set(taskId ?? '', entry);
      previousContext = entry.context;

      if (contextChanges) {
        report.push({
          info: {
            tasks: taskStates.slice(),
          },
          context: contextChanges,
        });
      }

      if (taskId !== undefined) {
        if (firstTaskEntries.get(taskId) === entry) {
          report.push({
            tasks: taskStates.map((t, i) =>
              i === taskIdx
                ? { state: TaskState.Starting, parent: parentIdx }
                : {
                    state: t !== EntryTaskState.None ? TaskState.Unchanged : TaskState.None,
                  },
            ),
          });
        }

        taskStates[taskIdx] = EntryTaskState.Member;
      }

      report.push({
        entry,
        info: {
          previousTimestamp: previousEntry?.timestamp,
          tasks: taskStates.slice(),
        },
      });

      if (taskId !== undefined) {
        if (lastTaskEntries.get(taskId) === entry) {
          report.push({
            tasks: taskStates.map((t, i) =>
              i === taskIdx
                ? { state: TaskState.Ending, parent: parentIdx }
                : {
                    state: t !== EntryTaskState.None ? TaskState.Unchanged : TaskState.None,
                  },
            ),
          });

          taskStates[taskIdx] = EntryTaskState.None;
        } else {
          taskStates[taskIdx] = EntryTaskState.Neighbor;
        }
      }
    }

    return report;
  }

  function getContextChanges(
    previous: Record<string, any>,
    current: Record<string, any>,
  ): ContextValueChange<any>[] | undefined {
    const changes: ContextValueChange<any>[] = [];
    const keys: Set<string> = new Set([...Object.keys(previous), ...Object.keys(current)]);

    for (const key of keys) {
      const from = previous[key];
      const to = current[key];

      if (!isSame(from, to)) {
        changes.push({ key, from, to });
      }
    }

    return changes.length ? changes : undefined;
  }

  function isSame(a: unknown, b: unknown): boolean {
    if (a === b) {
      return true;
    }

    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') {
      return false;
    }

    if (Array.isArray(a)) {
      return Array.isArray(b) ? a.length === b.length && a.every((v, i) => isSame(v, b[i])) : false;
    } else if (Array.isArray(b)) {
      return false;
    }

    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);

    for (const key of keys) {
      if (!isSame(a[key as keyof typeof a], b[key as keyof typeof b])) {
        return false;
      }
    }

    return true;
  }
</script>

<script lang="ts">
  import EllipsisVerticalIcon from '@lucide/svelte/icons/ellipsis-vertical';
  import ContextChange from './context-change.svelte';
  import Entry from './entry.svelte';
  import TaskChange from './task-change.svelte';

  let { entries, sparse }: TaskReportProps = $props();
  let report = $derived(prepareReport(entries, !sparse));
</script>

<div
  class="grid grid-cols-[min-content_1fr] overflow-hidden rounded border transition-colors"
  data-slot="task-report"
>
  {#each report as item, i}
    {#if i > 0 && sparse}
      <div class="col-span-full grid grid-cols-subgrid border-t">
        <div class="col-start-2 col-end-3 flex items-center px-3 py-2 text-muted-foreground">
          <EllipsisVerticalIcon class="size-2" />
        </div>
      </div>
    {/if}
    {#if item.tasks}
      <TaskChange class="not-first:border-t" {...item} />
    {:else if item.context}
      <ContextChange
        changes={item.context}
        tasks={item.info.tasks}
        initial={i === 0}
        class="not-first:border-t"
      />
    {:else}
      <Entry
        class="not-first:border-t"
        view={sparse ? (report.length === 1 ? 'expand' : 'compact') : 'default'}
        showDate={sparse && i === 0}
        {...item.entry}
        {...item.info}
      />
    {/if}
  {/each}
</div>
