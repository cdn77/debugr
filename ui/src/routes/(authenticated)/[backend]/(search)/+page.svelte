<script lang="ts">
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
  import type { SearchFilter } from '#lib/common/search.ts';
  import { Search } from '#lib/components/search/index.ts';
  import { str } from '#lib/components/task/content/utils.ts';
  import { TaskReport } from '#lib/components/task/index.ts';
  import { PageLink } from '#lib/components/ui/button/index.ts';
  import * as Collapsible from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  let { data, params } = $props();
  let submitting = $state(false);

  async function onsubmit(filter: SearchFilter): Promise<void> {
    submitting = true;
    await goto(`?q=${encodeURIComponent(JSON.stringify(filter))}`);
    submitting = false;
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
  <Search init={() => data.search} {onsubmit} />

  {#if submitting}
    <h3 class="px-1 text-muted-foreground">Loading...</h3>
  {:else if data.error}
    <h3 class="px-1 text-destructive">An internal error was encountered during search:</h3>

    <div class="flex flex-col">
      {#each data.error as err}
        <div class="py-4 not-first:border-t">
          {#if typeof err.message === 'string'}
            <p class={err.stack && 'text-destructive'}>{err.message}</p>
          {:else}
            <DataView data={err.message} />
          {/if}
          {#if err.stack}
            <Collapsible.Root>
              <Collapsible.Trigger class="text-sm text-muted-foreground">
                Stack trace <Collapsible.Icon />
              </Collapsible.Trigger>
              <Collapsible.Content
                class="py-1 pl-2 text-xs whitespace-pre-line text-gray-500 dark:text-gray-400"
              >
                {str(err.stack, '\n\n')}
              </Collapsible.Content>
            </Collapsible.Root>
          {/if}
        </div>
      {/each}
    </div>
  {:else if data.tasks}
    <div class="flex items-center gap-2 px-1">
      <h3>
        {data.tasks.length} result{data.tasks.length !== 1 ? 's' : ''}
      </h3>
      <PageLink>Click to copy a link to this result</PageLink>
    </div>

    <div class="grid grid-cols-[1fr_min-content] gap-x-4 gap-y-8">
      {#each data.tasks as { taskId, entries }, i (taskId ?? i)}
        {#if taskId !== undefined}
          <a
            href={resolve('/(authenticated)/[backend]/task/[id]?from=search', {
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
