<script module lang="ts">
  const df = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortGeneric',
    hourCycle: 'h24',
  });
</script>

<script lang="ts">
  import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
  import { ReportFilter, TaskReport, TaskReportFilters } from '#lib/components/task/index.ts';
  import { Button, PageLink } from '#lib/components/ui/button/index.ts';
  import { track } from '#lib/utils.ts';
  import { page } from '$app/state';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let filter = $derived(track(new ReportFilter(), data.entries));
</script>

{#if data.entries.length}
  <div class="mt-4 mb-8 flex flex-wrap items-center gap-4">
    {#if page.url.searchParams.get('from') === 'search'}
      <Button
        variant="outline"
        size="icon-lg"
        tooltip="Back to search results"
        onclick={() => history.back()}
      >
        <ChevronLeftIcon />
      </Button>
    {/if}
    <h1 class="text-2xl font-bold">
      {#each df.formatToParts(data.entries[0].timestamp) as part}
        {#if (part.type === 'literal' || part.type === 'unknown' || part.type === 'timeZoneName') && part.value !== ':'}
          <span class="text-muted-foreground">{part.value}</span>
        {:else}
          {part.value}
        {/if}
      {/each}
    </h1>
    <PageLink size="icon-lg">Click to copy a link to this report</PageLink>
  </div>

  <TaskReportFilters entries={data.entries} {filter} class="mb-10" />

  <TaskReport entries={filter.apply(data.entries)} />
{:else}
  <p class="py-8 text-center text-xl font-bold text-destructive">Task not found</p>
{/if}
