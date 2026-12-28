<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FloatFilter, IntFilter, NumericFilterParams } from '#lib/common/search.ts';
  import {
    type FieldError,
    type FieldMapper,
    float,
    int,
    type MaybeWrapped,
    NumericFieldState,
    unwrap,
  } from '../../fields/index.ts';
  import { OrdinalOperatorFieldState } from '../../operators/index.ts';
  import { validateAll } from './utils.ts';

  export type NumericFilterProps<F extends FloatFilter | IntFilter> = {
    id?: string;
    filter: NumericFilterState<F>;
    class?: ClassValue;
    addon?: Snippet;
  };

  abstract class NumericFilterState<F extends FloatFilter | IntFilter> {
    abstract readonly type: F['type'];
    readonly params: {
      operator: OrdinalOperatorFieldState;
      value: NumericFieldState;
    };

    constructor(
      readonly field: string,
      mapper: FieldMapper<number, number>,
      params?: MaybeWrapped<Partial<NumericFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        operator: new OrdinalOperatorFieldState(() => init?.operator ?? 'eq'),
        value: new NumericFieldState(mapper, () => init?.value),
      };
    }

    get filter(): F {
      return {
        type: this.type,
        field: this.field,
        params: {
          operator: this.params.operator.value,
          value: this.params.value.value,
        },
      } as F;
    }

    get errors(): FieldError[] {
      return [...this.params.operator.errors, ...this.params.value.errors];
    }

    validate(): boolean {
      return validateAll(this.params.operator, this.params.value);
    }
  }

  export class IntFilterState extends NumericFilterState<IntFilter> {
    readonly type = 'int';

    constructor(field: string, params?: MaybeWrapped<Partial<NumericFilterParams>>) {
      super(field, int().required(), params);
    }
  }

  export class FloatFilterState extends NumericFilterState<FloatFilter> {
    readonly type = 'float';

    constructor(field: string, params?: MaybeWrapped<Partial<NumericFilterParams>>) {
      super(field, float().required(), params);
    }
  }
</script>

<script lang="ts" generics="F extends FloatFilter | IntFilter">
  import { NumericField } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: NumericFilterProps<F> = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker id={`${id}__operator`} field={filter.params.operator} />
    <NumericField id={`${id}__value`} field={filter.params.value} />
  {/snippet}
</Container>
