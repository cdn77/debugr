<script module lang="ts">
  import type { EntryTaskState } from './entry-tasks.svelte';

  export type HeaderProps = {
    timestamp: Date;
    previousTimestamp?: Date;
    showDate?: boolean;
    tasks?: EntryTaskState[];
    level: number;
  };
</script>

<script lang="ts">
  import { Time } from '#lib/components/ui/datetime/index.ts';
  import EntryTasks from './entry-tasks.svelte';
  import { levelClass } from './utils.ts';

  let { timestamp, previousTimestamp, showDate, tasks, level }: HeaderProps = $props();
</script>

<div class={['flex items-stretch pr-3 pl-2', levelClass(level)]}>
  {#if tasks?.length}
    <EntryTasks {tasks} />
  {/if}
  <div class="shrink-0 grow-0 py-2 pl-1 text-end">
    <Time value={timestamp} {showDate} />
    {#if previousTimestamp}
      {let dt = $derived(timestamp.getTime() - previousTimestamp.getTime())}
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
