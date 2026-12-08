<script module lang="ts">
  export type ObjectProps = {
    value: Record<string, any>;
    depth?: number;
  };
</script>

<script lang="ts">
  import KeyValuePair from './key-value-pair.svelte';
  import Token from './token.svelte';

  let { value, depth = 0 }: ObjectProps = $props();
  let entries = $derived(Object.entries(value));
</script>

{#if entries.length}
  <div>
    {#each entries as [key, value] (key)}
      <KeyValuePair {key} {value} depth={depth + 1} />
    {/each}
  </div>
{:else}
  <Token kind="default">{`{}`}</Token>
{/if}
