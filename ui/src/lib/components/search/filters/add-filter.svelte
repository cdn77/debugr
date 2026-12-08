<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Filter } from '#lib/common/search.ts';

  export type AddFilterProps = {
    onadd?: (entryType: string, filter: Filter) => void;
    class?: ClassValue;
  };

  function isUuid(value: string): boolean {
    return /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i.test(value);
  }
</script>

<script lang="ts">
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
  import * as Command from '#lib/components/ui/command/index.ts';
  import { InlineDataView } from '#lib/components/ui/data-view/index.ts';
  import { cn } from '#lib/utils.ts';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { type FilterDefinition, getSearchContext } from '../context.svelte.ts';

  const search = getSearchContext();
  let { onadd, class: className }: AddFilterProps = $props();
  let container: HTMLElement | null = $state(null);
  let open = $state(false);
  let value = $state('');

  function onkeydown(evt: KeyboardEvent): void {
    if (open && evt.key === 'Escape') {
      open = false;
    }
  }

  function onpointerdown(evt: PointerEvent): void {
    if (open && container && evt.target instanceof Node && !container.contains(evt.target)) {
      open = false;
    }
  }

  function oninput(): void {
    open = true;
  }

  function add(entryType: string, field: string, filter: FilterDefinition<any>): void {
    value = '';
    open = false;

    onadd?.(entryType, {
      field,
      type: filter.type,
      params: filter.defaults as any,
    });
  }

  async function goToTask(): Promise<void> {
    if (page.params.backend?.length && isUuid(value)) {
      await goto(
        resolve('/(authenticated)/[backend]/task/[id]', {
          backend: page.params.backend,
          id: value.toLowerCase(),
        }),
      );
    }
  }
</script>

<svelte:body {onkeydown} {onpointerdown} />

<div bind:this={container} class={cn('relative z-50 h-12', className)}>
  <Command.Root
    data-state={open ? 'open' : undefined}
    class="relative top-0 left-0 h-auto min-h-full not-data-open:bg-transparent"
  >
    <Command.Input
      bind:value
      placeholder="Add filter or paste Task ID..."
      {oninput}
      onfocus={oninput}
      onpointerdown={oninput}
    />
    <Command.List class={cn(open || 'hidden')}>
      <Command.Empty>No results found.</Command.Empty>
      {#each search.entryTypes.values() as entry, i (entry.entryType)}
        {#if i > 0}
          <Command.Separator />
        {/if}
        <Command.Group heading={entry.label}>
          {#each entry.groups as [group, fields] (group)}
            {#each fields as field (field)}
              {#each field.filterDefinitions as filter (filter)}
                <Command.Item
                  value={`${entry.label} ${group ?? ''} ${field.label} ${filter.label ?? ''}`}
                  onSelect={() => add(entry.entryType, field.field, filter)}
                  class="pl-4"
                >
                  <strong>
                    {#if group}
                      <span class="text-muted-foreground">{group}:</span>
                    {/if}
                    {field.label}
                  </strong>
                  {#if filter.label}
                    <em class="opacity-70">{filter.label}</em>
                  {/if}
                </Command.Item>
              {/each}
            {/each}
          {/each}
        </Command.Group>
      {/each}
      {#if isUuid(value)}
        <Command.Group>
          <Command.Item {value} onSelect={goToTask} class="cursor-pointer">
            Go to task <InlineDataView data={value} />
            <ArrowRightIcon />
          </Command.Item>
        </Command.Group>
      {/if}
    </Command.List>
  </Command.Root>
</div>
