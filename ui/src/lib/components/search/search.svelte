<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { SearchFilter } from '#lib/common/search.ts';
  import type { MaybeWrapped } from './fields/index.ts';

  export type SearchProps = {
    init?: MaybeWrapped<SearchFilter>;
    onsubmit?: (filter: SearchFilter) => void;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import { Separator } from '#lib/components/ui/separator/index.ts';
  import { cn } from '#lib/utils.ts';
  import { initSearchContext } from './context.svelte.ts';
  import EntrySearch from './entry-search.svelte';
  import { AddFilterComponent, DateTimeRangeFilterComponent } from './filters/index.ts';
  import { LogicOperatorSwitch } from './operators/index.ts';
  import { SearchState } from './state.svelte.ts';

  const context = initSearchContext();
  let { init, onsubmit, class: className }: SearchProps = $props();
  let search = $derived(new SearchState(context, init));

  const submit = (evt: SubmitEvent) => {
    evt.preventDefault();

    if (search.validate()) {
      onsubmit?.(search.filter);
    }
  };
</script>

<form class={cn('flex flex-col gap-6 px-2', className)} onsubmit={submit}>
  <div class="flex items-center gap-2">
    <AddFilterComponent {search} class="-my-2 -ml-2 grow" />
    <DateTimeRangeFilterComponent filter={search.timeRange} class="mr-2 h-8 w-auto" />
    <Button type="submit" size="lg">Search</Button>
  </div>

  <div class="grid grid-cols-[max-content_1fr] items-start gap-x-4 gap-y-2 px-2">
    <div>
      <LogicOperatorSwitch field={search.operator} class={[search.entries.size < 2 && 'hidden']} />
    </div>

    <div class="grid grid-cols-[max-content_max-content_1fr] items-center gap-x-4 gap-y-2">
      {#each search.entries as [entryType, filter] (entryType)}
        <EntrySearch
          {entryType}
          search={filter}
          onremove={() => search.entries.delete(entryType)}
        />
      {/each}
      {#each search.errors as error (error.message)}
        <span class="text-xs text-destructive">{error.message}</span>
      {/each}
    </div>
  </div>

  <Separator />
</form>
