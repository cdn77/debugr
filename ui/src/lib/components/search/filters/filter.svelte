<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { SingleFilterState } from './types/index.ts';

  export type FilterProps = {
    id?: string;
    filter: SingleFilterState;
    onremove?: () => void;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import TrashIcon from '@lucide/svelte/icons/trash';
  import { untrack } from 'svelte';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { initFieldContext } from '../context.svelte.ts';
  import {
    BooleanFilterComponent,
    DateTimeFilterComponent,
    DateTimeRangeFilterComponent,
    EnumFilterComponent,
    FulltextFilterComponent,
    IpFilterComponent,
    KeyValFilterComponent,
    NumericFilterComponent,
    NumericRangeFilterComponent,
    StringFilterComponent,
  } from './types/index.ts';

  let { filter, onremove, ...rest }: FilterProps = $props();

  initFieldContext(untrack(() => filter.field));
</script>

{#if filter.type === 'boolean'}
  <BooleanFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'datetime'}
  <DateTimeFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'datetime-range'}
  <DateTimeRangeFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'enum'}
  <EnumFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'float'}
  <NumericFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'int'}
  <NumericFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'float-range'}
  <NumericRangeFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'int-range'}
  <NumericRangeFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'fulltext'}
  <FulltextFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'ip'}
  <IpFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'key-value'}
  <KeyValFilterComponent {filter} {addon} {...rest} />
{:else if filter.type === 'string'}
  <StringFilterComponent {filter} {addon} {...rest} />
{/if}

{#snippet addon()}
  <InputGroup.Addon align="inline-end" class="has-[>button]:-mr-2">
    <InputGroup.Button size="icon-sm" onclick={onremove} class="rounded-l-none">
      <TrashIcon />
    </InputGroup.Button>
  </InputGroup.Addon>
{/snippet}
