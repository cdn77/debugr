<script module lang="ts">
  import type { HtmlRenderOptions } from '#lib/common/config.ts';

  export type HtmlProps = Omit<HtmlRenderOptions, 'type'> & {
    data: unknown;
  };
</script>

<script lang="ts">
  import type { HtmlNode } from '#lib/expression-parser/index.ts';
  import { formatContent } from './utils.ts';

  let { content: src, data }: HtmlProps = $props();
  let content = $derived(formatContent(src, data, true));
</script>

<div class="typeset typeset-custom">
  {@render html(content)}
</div>

{#snippet html(content: HtmlNode[])}
  {#each content as node}
    {#if typeof node === 'string'}
      {node}
    {:else if node.content.length}
      <svelte:element this={node.name} {...node.attrs}>
        {@render html(node.content)}
      </svelte:element>
    {:else}
      <svelte:element this={node.name} {...node.attrs} />
    {/if}
  {/each}
{/snippet}
