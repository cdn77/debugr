<script module lang="ts">
  import type { EntryFilter, Filter } from '#lib/common/search.ts';
  import type { DeepPartial } from '#lib/common/types.ts';
  import type { RemoteFormFields } from '$app/server';

  export type EntrySearchProps = {
    entryType: string;
    search: RemoteFormFields<EntryFilter>;
    onremove?: () => void;
  };

  type ValidFilter = DeepPartial<Filter> & {
    type: Filter['type'];
  };
</script>

<script lang="ts">
  import { initEntryFilterContext } from './context.svelte.ts';
  import { FilterComponent } from './filters/index.ts';
  import { LogicOperatorSwitch } from './operators/index.ts';

  let { entryType, search, onremove }: EntrySearchProps = $props();

  // svelte-ignore state_referenced_locally
  const context = initEntryFilterContext(entryType);
  let filters = $derived(
    search.filters.value()?.filter((f): f is ValidFilter => f?.type !== undefined) ?? [],
  );

  function remove(i: number): void {
    const filters = search.filters.value()?.filter((_, idx) => idx !== i) ?? [];

    if (filters.length) {
      search.filters.set(filters);
    } else {
      onremove?.();
    }
  }
</script>

<div class="col-span-full grid grid-cols-subgrid items-center">
  <h3 class="text-xs font-bold">{context.label}</h3>
  <div>
    <LogicOperatorSwitch field={search.operator} class={[filters.length < 2 && 'hidden']} />
  </div>
  <div class="flex grow flex-wrap items-center gap-2">
    {#each filters as filter, i (`${i}.${filter.type}`)}
      <FilterComponent
        filter={search.filters[i]}
        class="w-auto grow-0"
        onremove={() => remove(i)}
      />
    {/each}
    {#each search.filters.issues() as issue (issue)}
      <span class="text-xs text-destructive">{issue.message}</span>
    {/each}
  </div>
  <input {...search.entryType.as('hidden', entryType)} />
</div>
