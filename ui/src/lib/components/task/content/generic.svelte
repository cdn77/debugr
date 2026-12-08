<script module lang="ts">
  import type { GenericData } from '@debugr/elastic-common';

  export type GenericEntryProps = {
    data: GenericData;
    minimal?: boolean;
  };
</script>

<script lang="ts">
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import ErrorBlock from './error-block.svelte';
  import { str } from './utils.ts';

  let { data: entryData, minimal }: GenericEntryProps = $props();
  let message = $derived(entryData.message);
  let error = $derived((!message?.length || !minimal) && entryData.error);
  let data = $derived(((!message?.length && !error) || !minimal) && entryData.data);
</script>

{#if message?.length}
  <p class="whitespace-pre-line">{str(message, '\n')}</p>
{/if}

{#if error}
  <ErrorBlock {...error} />
{/if}

{#if data && Object.keys(data).length}
  <DataView {data} />
{/if}
