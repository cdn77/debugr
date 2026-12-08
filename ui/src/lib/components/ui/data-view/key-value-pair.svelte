<script module lang="ts">
  export type KeyValuePairProps = {
    key?: keyof any;
    value: unknown;
    depth?: number;
  };
</script>

<script lang="ts">
  import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
    CollapsibleIcon,
  } from '#lib/components/ui/collapsible/index.ts';
  import Render from './render.svelte';
  import Token from './token.svelte';
  import { getValueInfo, count } from './utils';

  let { key, value, depth = 0 }: KeyValuePairProps = $props();
  let info = $derived(getValueInfo(value));
  let open = $derived(depth < 4);
</script>

{#if info.multiline}
  <Collapsible bind:open>
    {@render label()}
    <CollapsibleContent
      class="grid grid-cols-[min-content_1fr] before:block before:whitespace-pre before:content-['__']"
    >
      <Render {value} {info} {depth} />
    </CollapsibleContent>
  </Collapsible>
{:else}
  <div>
    {@render label()}
    <Render {value} {info} {depth} />
  </div>
{/if}

{#snippet label()}
  {#if info.multiline}
    <CollapsibleTrigger>
      {@render formattedKey()}
    </CollapsibleTrigger>
  {:else}
    {@render formattedKey()}
  {/if}
{/snippet}

{#snippet formattedKey()}
  {#if key !== undefined}
    <Token kind="property">{key}</Token><Token kind="default">:</Token>
  {:else}
    <Token kind="default">-</Token>
  {/if}
  {#if info.multiline}
    <CollapsibleIcon class="-mr-0.5 -ml-px" />

    {#if info.type === 'string'}
      <Token kind="marker">{'|'}</Token>
    {:else if info.type === 'object' && !open}
      <Token kind="default">{'{'}</Token>
      <Token kind="comment">{count(Object.keys(info.value), 'key')}</Token>
      <Token kind="default">{'}'}</Token>
    {:else if info.type === 'array' && !open}
      <Token kind="default">[</Token>
      <Token kind="comment">{count(info.value, 'item')}</Token>
      <Token kind="default">]</Token>
    {/if}
  {/if}
{/snippet}
