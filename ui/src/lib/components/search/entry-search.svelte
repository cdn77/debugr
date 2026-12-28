<script module lang="ts">
  import type { EntryFilterState } from './state.svelte.ts';

  export type EntrySearchProps = {
    entryType: string;
    search: EntryFilterState;
    onremove?: () => void;
  };
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { initEntryFilterContext } from './context.svelte.ts';
  import { FilterComponent, type SingleFilterState } from './filters/index.ts';
  import { LogicOperatorSwitch } from './operators/index.ts';

  let { entryType, search, onremove }: EntrySearchProps = $props();

  const context = initEntryFilterContext(untrack(() => entryType));

  function remove(filter: SingleFilterState): void {
    search.filters.delete(filter);

    if (!search.filters.size) {
      onremove?.();
    }
  }
</script>

<div class="col-span-full grid grid-cols-subgrid items-start">
  <h3 class="flex h-7 items-center text-xs font-bold">{context.label}</h3>
  <div class="flex h-7 items-center">
    <LogicOperatorSwitch field={search.operator} class={[search.filters.size < 2 && 'hidden']} />
  </div>
  <div class="flex grow flex-wrap items-center gap-x-2 gap-y-6">
    {#each search.filters as filter, i (`${i}.${filter.type}`)}
      <FilterComponent {filter} class="w-auto grow-0" onremove={() => remove(filter)} />
    {/each}
  </div>
</div>
