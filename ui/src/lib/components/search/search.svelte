<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { EntryFilter, SearchFilter } from '#lib/common/search.ts';
  import type { DeepPartial } from '#lib/common/types.ts';
  import type { RemoteForm } from '$app/server';

  export type SearchProps = {
    form: RemoteForm<SearchFilter, any>;
    onsubmit?: (filter: SearchFilter) => void;
    class?: ClassValue;
  };

  type ValidEntryFilter = DeepPartial<EntryFilter> & { entryType: string };
</script>

<script lang="ts">
  import type { Filter } from '#lib/common/search.ts';
  import { Button } from '#lib/components/ui/button/index.ts';
  import { Separator } from '#lib/components/ui/separator/index.ts';
  import { cn } from '#lib/utils.ts';
  import type { RemoteFormEnhanceCallback } from '$app/server';
  import { initSearchContext } from './context.svelte.ts';
  import EntrySearch from './entry-search.svelte';
  import { FieldIssues } from './fields/index.ts';
  import { AddFilterComponent, DateTimeRangeFilterComponent } from './filters/index.ts';
  import { LogicOperatorSwitch } from './operators/index.ts';

  initSearchContext();

  let { form, onsubmit, class: className }: SearchProps = $props();
  let entries = $derived(
    form.fields.entries.value()?.filter((v): v is ValidEntryFilter => v?.entryType !== undefined) ??
      [],
  );
  let loading = $state(false);

  function onadd(entryType: string, filter: Filter): void {
    let entries = form.fields.entries.value() ?? [];
    let entry = entries.find((entry): entry is ValidEntryFilter => entry?.entryType === entryType);

    if (!entry) {
      entry = { entryType, operator: 'and', filters: [] };
      entries = [...entries, entry];
    }

    entry.filters = [...(entry.filters ?? []), filter];
    form.fields.entries.set(entries);
  }

  function remove(entryType: string): void {
    form.fields.entries.set(
      form.fields.entries.value().filter((entry) => entry?.entryType !== entryType),
    );
  }

  const submit: RemoteFormEnhanceCallback<SearchFilter> = async (form) => {
    loading = true;

    if (await form.submit()) {
      onsubmit?.(form.fields.value() as SearchFilter);
    }

    loading = false;
  };
</script>

<form {...form.enhance(submit)} class={cn('flex flex-col gap-4 px-2', className)}>
  <FieldIssues>
    <div class="flex items-center gap-2">
      <AddFilterComponent {onadd} class="-my-2 -ml-2 grow" />
      <DateTimeRangeFilterComponent params={form.fields.timeRange} class="mr-2 h-8 w-auto" />
      <Button type="submit" size="lg" disabled={loading}>Search</Button>
    </div>

    <div class="grid grid-cols-[max-content_1fr] items-start gap-x-4 gap-y-2 px-2">
      <LogicOperatorSwitch field={form.fields.operator} class={[entries.length < 2 && 'hidden']} />

      <div
        class="grid grid-cols-[max-content_max-content_1fr_min-content] items-center gap-x-4 gap-y-2"
      >
        {#each entries as { entryType }, i (entryType)}
          <EntrySearch
            {entryType}
            search={form.fields.entries[i]}
            onremove={() => remove(entryType)}
          />
        {/each}

        {#each form.fields.entries.issues() as issue (issue)}
          <div class="col-span-full px-2 text-xs text-destructive">
            {issue.message}
          </div>
        {/each}
      </div>
    </div>
  </FieldIssues>

  <Separator />
</form>
