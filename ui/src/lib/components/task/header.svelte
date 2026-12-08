<script module lang="ts">
  import { LogLevel } from '#lib/common/types.ts';
  import type { EntryTaskState } from './entry-tasks.svelte';

  export type HeaderProps = {
    timestamp: Date;
    previousTimestamp?: Date;
    showDate?: boolean;
    tasks?: EntryTaskState[];
    level: number;
  };

  const levelMap: Map<number, string> = new Map([
    [LogLevel.FATAL, 'bg-fuchsia-400 dark:bg-fuchsia-600'],
    [LogLevel.ERROR, 'bg-red-300 dark:bg-red-700'],
    [LogLevel.WARNING, 'bg-orange-200 dark:bg-orange-500'],
    [LogLevel.INFO, 'bg-blue-200 dark:bg-blue-500'],
    [LogLevel.ALL, 'bg-gray-200 dark:bg-gray-500'],
    [LogLevel.INTERNAL, 'bg-pink-400 dark:bg-pink-600'],
  ]);

  function levelClass(level: number): string | undefined {
    for (const [threshold, cls] of levelMap) {
      if (level >= threshold) {
        return cls;
      }
    }

    return undefined;
  }
</script>

<script lang="ts">
  import { Time } from '#lib/components/ui/datetime/index.ts';
  import EntryTasks from './entry-tasks.svelte';

  let { timestamp, previousTimestamp, showDate, tasks, level }: HeaderProps = $props();
</script>

<div class={['flex items-stretch pr-3 pl-2', levelClass(level)]}>
  {#if tasks?.length}
    <EntryTasks {tasks} />
  {/if}
  <div class="shrink-0 grow-0 py-2 pl-1 text-end">
    <Time value={timestamp} {showDate} />
    {#if previousTimestamp}
      {@const dt = timestamp.getTime() - previousTimestamp.getTime()}
      <div class="text-xs text-gray-500 dark:text-gray-300">
        {#if dt > 1000}
          <strong>+{Math.round(dt / 100) / 10} s</strong>
        {:else}
          <em>+{dt} ms</em>
        {/if}
      </div>
    {/if}
  </div>
</div>
