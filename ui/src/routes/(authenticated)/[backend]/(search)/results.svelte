<script module lang="ts">
  import type { SearchResult } from '#lib/server/elastic.ts';

  export type ResultsProps = {
    backend: string;
    tasks: SearchResult[];
  };
</script>

<script lang="ts">
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
  import { TaskReport } from '#lib/components/task/index.ts';
  import { PageLink } from '#lib/components/ui/button/index.ts';
  import { resolve } from '$app/paths';

  let { backend, tasks }: ResultsProps = $props();

  function onclick(evt: MouseEvent): void {
    if (!(evt.target instanceof Element)) {
      return;
    }

    if (evt.target.closest('input, select, textarea, button')) {
      evt.preventDefault();
      evt.stopPropagation();
    }
  }
</script>

<div class="flex items-center gap-2 px-1">
  <h3>
    {tasks.length} result{tasks.length !== 1 ? 's' : ''}
  </h3>
  <PageLink>Click to copy a link to this result</PageLink>
</div>

<div class="grid grid-cols-[1fr_min-content] gap-x-4 gap-y-8">
  {#each tasks as { taskId: id, entries }, i (id ?? i)}
    {#if id !== undefined}
      <a
        href={resolve('/(authenticated)/[backend]/task/[id]?from=search', { backend, id })}
        class="col-span-2 grid grid-cols-subgrid items-center py-8 hover:[&>[data-slot=task-report]]:border-ring"
        {onclick}
      >
        <TaskReport sparse {entries} />
        <ArrowRightIcon class="size-6" />
      </a>
    {:else}
      <div class="col-span-2 grid grid-cols-subgrid hover:[&>[data-slot=task-report]]:border-ring">
        <TaskReport sparse {entries} />
      </div>
    {/if}
  {/each}
</div>
