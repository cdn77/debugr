<script lang="ts">
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
  import { untrack } from 'svelte';
  import type { SearchFilter } from '#lib/common/search.ts';
  import { Search } from '#lib/components/search/index.ts';
  import { TaskReport } from '#lib/components/task/index.ts';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { searchForm } from './search.remote.ts';

  let { params } = $props();

  let form = $derived.by(() => {
    const query = page.url.searchParams.get('q');

    if (query?.length) {
      untrack(() => searchForm.fields.set(JSON.parse(query)));
    }

    return searchForm;
  });

  function onsubmit(filter: SearchFilter): void {
    const url = new URL(page.url.href);

    if (filter.entries.length) {
      url.searchParams.set('q', JSON.stringify(filter));
    } else {
      url.searchParams.delete('q');
    }

    goto(url);
  }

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

<div class="flex flex-col gap-8">
  <Search {form} {onsubmit} />

  {#if form.result}
    {#if form.result.error}
      <h3 class="px-1 text-destructive">
        An error was encountered during search, please see console output.
      </h3>
    {:else}
      <h3 class="px-1">
        {form.result.tasks.length} result{form.result.tasks.length !== 1 ? 's' : ''}
      </h3>
    {/if}
    <div class="grid grid-cols-[1fr_min-content] gap-x-4 gap-y-8">
      {#each form.result.tasks as { taskId, entries }, i (taskId ?? i)}
        {#if taskId !== undefined}
          <a
            href={resolve('/(authenticated)/[backend]/task/[id]', {
              backend: params.backend,
              id: taskId,
            })}
            class="col-span-2 grid grid-cols-subgrid items-center py-8 hover:[&>[data-slot=task-report]]:border-ring"
            {onclick}
          >
            <TaskReport sparse {entries} />
            <ArrowRightIcon class="size-6" />
          </a>
        {:else}
          <div
            class="col-span-2 grid grid-cols-subgrid hover:[&>[data-slot=task-report]]:border-ring"
          >
            <TaskReport sparse {entries} />
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>
