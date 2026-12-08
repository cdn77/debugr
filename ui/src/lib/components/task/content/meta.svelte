<script module lang="ts">
  export type MetaProps = {
    values: Record<string, any>;
  };
</script>

<script lang="ts">
  let { values }: MetaProps = $props();
  let entries = $derived(Object.entries(values).filter(([_, v]) => v !== undefined && v !== null));
</script>

{#if entries.length}
  <p class="text-xs text-gray-500">
    {#each entries as [label, value], i (label)}
      {i > 0 ? ' | ' : ''}
      <strong>{label}</strong>: {value}
    {/each}
  </p>
{/if}
