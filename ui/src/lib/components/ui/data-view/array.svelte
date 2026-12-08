<script module lang="ts">
  export type ObjectProps = {
    value: unknown[];
    depth?: number;
  };
</script>

<script lang="ts">
  import KeyValuePair from './key-value-pair.svelte';
  import Token from './token.svelte';

  let { value: items, depth = 0 }: ObjectProps = $props();
</script>

{#if items.length}
  <div>
    {#each items as value, i (i)}
      <KeyValuePair {value} depth={depth + 1} />
    {/each}
  </div>
{:else}
  <Token kind="default">[]</Token>
{/if}
