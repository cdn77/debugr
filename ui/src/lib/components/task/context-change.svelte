<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { EntryTaskState } from './entry-tasks.svelte';

  export type ContextValueChange<T> = {
    key: string;
    from?: T | null;
    to?: T | null;
  };

  export type ContextChangeProps = {
    initial?: boolean;
    changes: ContextValueChange<any>[];
    tasks?: EntryTaskState[];
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import MoveRightIcon from '@lucide/svelte/icons/move-right';
  import { InlineDataView } from '#lib/components/ui/data-view/index.ts';
  import { cn } from '#lib/utils.ts';
  import EntryTasks from './entry-tasks.svelte';

  let { initial, changes, tasks, class: className }: ContextChangeProps = $props();
</script>

<div
  class={cn(
    'col-span-full grid grid-cols-subgrid items-baseline items-stretch overflow-hidden text-sm',
    className,
  )}
>
  <div class="pr-3 pl-2">
    {#if tasks?.length}
      <EntryTasks {tasks} />
    {/if}
  </div>
  <div class="px-3 py-2">
    <h3 class="font-bold">{initial ? 'Context:' : 'Context change:'}</h3>

    <ul class="list-disc pl-6">
      {#each changes as change (change.key)}
        <li class="flex items-center gap-2">
          <strong>{change.key}:</strong>
          {#if !initial}
            <InlineDataView data={change.from} />
            <MoveRightIcon class="size-4" />
          {/if}
          <InlineDataView data={change.to} />
        </li>
      {/each}
    </ul>
  </div>
</div>
