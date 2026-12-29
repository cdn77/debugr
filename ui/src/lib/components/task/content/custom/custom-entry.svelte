<script module lang="ts">
  import type { RenderOptions } from '#lib/common/config.ts';

  export type CustomEntryProps = {
    data: unknown;
    blocks: RenderOptions[];
    minimal?: boolean;
  };
</script>

<script lang="ts">
  import DataBlock from './data.svelte';
  import ErrorBlock from './error.svelte';
  import HtmlBlock from './html.svelte';
  import TextBlock from './text.svelte';

  let { data, blocks, minimal }: CustomEntryProps = $props();
</script>

{#each minimal ? blocks.slice(0, 1) : blocks as block, i (i)}
  {#if block.type === 'text'}
    <TextBlock {...block} {data} />
  {:else if block.type === 'html'}
    <HtmlBlock {...block} {data} />
  {:else if block.type === 'data'}
    <DataBlock {...block} {data} />
  {:else if block.type === 'error'}
    <ErrorBlock {...block} {data} />
  {/if}
{/each}
