<script lang="ts">
  import type { SearchFilter } from '#lib/common/search.ts';
  import { Search } from '#lib/components/search/index.ts';
  import { goto } from '$app/navigation';
  import ErrorLog from './error-log.svelte';
  import Results from './results.svelte';

  let { data, params } = $props();
  let submitting = $state(false);

  async function onsubmit(filter: SearchFilter): Promise<void> {
    submitting = true;
    await goto(`?q=${encodeURIComponent(JSON.stringify(filter))}`);
    submitting = false;
  }
</script>

<div class="flex flex-col gap-8">
  <Search init={() => data.search} {onsubmit} />

  {#if submitting}
    <h3 class="px-1 text-muted-foreground">Loading...</h3>
  {:else if data.error}
    <ErrorLog log={data.error} />
  {:else if data.tasks}
    <Results backend={params.backend} tasks={data.tasks} />
  {/if}
</div>
