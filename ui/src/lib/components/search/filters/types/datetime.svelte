<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { DateTimeFilter, DateTimeFilterParams } from '#lib/common/search.ts';
  import {
    DateTimeFieldState,
    type FieldError,
    type MaybeWrapped,
    unwrap,
  } from '../../fields/index.ts';
  import { OrdinalOperatorFieldState } from '../../operators/index.ts';
  import { validateAll } from './utils.ts';

  export type DateTimeFilterProps = {
    id?: string;
    filter: DateTimeFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class DateTimeFilterState {
    readonly type = 'datetime';
    readonly params: {
      operator: OrdinalOperatorFieldState;
      value: DateTimeFieldState;
    };

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<DateTimeFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        operator: new OrdinalOperatorFieldState(() => init?.operator ?? 'eq'),
        value: DateTimeFieldState.required(() => init?.value),
      };
    }

    get filter(): DateTimeFilter {
      return {
        type: 'datetime',
        field: this.field,
        params: {
          operator: this.params.operator.value,
          value: this.params.value.value,
        },
      };
    }

    get errors(): FieldError[] {
      return [...this.params.operator.errors, ...this.params.value.errors];
    }

    validate(): boolean {
      return validateAll(this.params.operator, this.params.value);
    }
  }
</script>

<script lang="ts">
  import { DateTimeField } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: DateTimeFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker id={`${id}__operator`} field={filter.params.operator} />
    <DateTimeField {id} field={filter.params.value} />
  {/snippet}
</Container>
