<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Filter } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type FilterProps = {
    id?: string;
    filter: RemoteFormFields<Filter>;
    onremove?: () => void;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import TrashIcon from '@lucide/svelte/icons/trash';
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
  let type = $derived(filter.type.value()!);

  // svelte-ignore state_referenced_locally
  initFieldContext(filter.field.value()!, () => filter.allIssues());
</script>

{#if type === 'boolean'}
  <BooleanFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'datetime'}
  <DateTimeFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'datetime-range'}
  <DateTimeRangeFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'enum'}
  <EnumFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'float' || type === 'int'}
  <NumericFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'float-range' || type === 'int-range'}
  <NumericRangeFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'fulltext'}
  <FulltextFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'ip'}
  <IpFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'key-value'}
  <KeyValFilterComponent params={filter.params as any} {addon} {...rest} />
{:else if type === 'string'}
  <StringFilterComponent params={filter.params as any} {addon} {...rest} />
{/if}

<input {...filter.field.as('hidden', filter.field.value()!)} />
<input {...filter.type.as('hidden', filter.type.value()!)} />

{#snippet addon()}
  <InputGroup.Addon align="inline-end" class="has-[>button]:-mr-2">
    <InputGroup.Button size="icon-sm" onclick={onremove} class="rounded-l-none">
      <TrashIcon />
    </InputGroup.Button>
  </InputGroup.Addon>
{/snippet}
