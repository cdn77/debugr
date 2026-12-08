<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { LogEntry } from '#lib/common/types.ts';
  import type { EntryTaskState } from './entry-tasks.svelte';

  export type LogEntryProps = LogEntry & {
    previousTimestamp?: Date;
    tasks?: EntryTaskState[];
    showDate?: boolean;
    view?: 'default' | 'compact' | 'expand';
    class?: ClassValue;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '#lib/utils.ts';
  import Content from './content.svelte';
  import Header from './header.svelte';

  let {
    timestamp,
    previousTimestamp,
    tasks,
    level,
    type,
    data,
    context,
    showDate = false,
    view = 'default',
    class: className,
    children,
  }: LogEntryProps = $props();
</script>

<div
  class={cn(
    'col-span-full grid grid-cols-subgrid items-stretch overflow-hidden text-sm',
    className,
  )}
>
  <Header {timestamp} {previousTimestamp} {showDate} {level} {tasks} />
  <div class="flex flex-col gap-2 px-3 py-2">
    <Content
      {type}
      {data}
      minimal={view === 'compact'}
      context={view === 'expand' ? context : undefined}
    />
  </div>
  {@render children?.()}
</div>
