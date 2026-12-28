<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { DateTimeRangeFilter, DateTimeRangeFilterParams } from '#lib/common/search.ts';
  import { DateTimeRangeState, type FieldError, type MaybeWrapped } from '../../fields/index.ts';

  export type DateTimeRangeFilterProps = {
    id?: string;
    class?: ClassValue;
    filter: DateTimeRangeFilterState;
    addon?: Snippet;
  };

  export class DateTimeRangeFilterState {
    readonly type = 'datetime-range';
    readonly params: DateTimeRangeState;

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<DateTimeRangeFilterParams>>,
    ) {
      this.params = new DateTimeRangeState(params);
    }

    get filter(): DateTimeRangeFilter {
      return {
        type: 'datetime-range',
        field: this.field,
        params: this.params.value,
      };
    }

    get errors(): FieldError[] {
      return this.params.errors;
    }

    validate(): boolean {
      return this.params.validate();
    }
  }
</script>

<script lang="ts">
  import { DateTimeRangeField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: DateTimeRangeFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <DateTimeRangeField id={`${id}__range`} class="order-1" params={filter.params} />
  {/snippet}
</Container>
