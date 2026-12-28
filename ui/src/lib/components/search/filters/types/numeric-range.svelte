<script module lang="ts">
  import type { NumericEnumOption } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type {
    FloatRangeFilter,
    IntRangeFilter,
    NumericRangeFilterParams,
  } from '#lib/common/search.ts';
  import {
    BooleanFieldState,
    type FieldError,
    type FieldMapper,
    float,
    int,
    type MaybeWrapped,
    normalizeEnumOptions,
    type NumericApi,
    NumericFieldState,
    SingleSelectFieldState,
    unwrap,
  } from '../../fields/index.ts';
  import { validateAll } from './utils.ts';

  export type NumericRangeFilterProps<F extends FloatRangeFilter | IntRangeFilter> = {
    id?: string;
    filter: NumericRangeFilterState<F>;
    class?: ClassValue;
    addon?: Snippet;
  };

  abstract class NumericRangeFilterState<F extends FloatRangeFilter | IntRangeFilter> {
    abstract readonly type: F['type'];
    readonly params: {
      min: NumericFieldState | SingleSelectFieldState<number, number>;
      gte: BooleanFieldState;
      max: NumericFieldState | SingleSelectFieldState<number, number>;
      lte: BooleanFieldState;
    };

    constructor(
      readonly field: string,
      mapper: FieldMapper<number, number, NumericApi<number>>,
      params?: MaybeWrapped<Partial<NumericRangeFilterParams>>,
      enumDef?: NumericEnumOption[] | Record<string, number>,
    ) {
      const init = $derived(unwrap(params));
      const items = enumDef && normalizeEnumOptions(enumDef);
      const min = mapper;
      const max = mapper.gt(
        () => this.params.min.input ?? undefined,
        'Range end must be greater than range start',
      );

      this.params = {
        min: items
          ? new SingleSelectFieldState(items, min, undefined, () => init?.min)
          : new NumericFieldState(min, () => init?.min),
        gte: new BooleanFieldState(() => init?.gte),
        max: items
          ? new SingleSelectFieldState(items, max, undefined, () => init?.max)
          : new NumericFieldState(max, () => init?.max),
        lte: new BooleanFieldState(() => init?.lte),
      };
    }

    get filter(): F {
      return {
        type: this.type,
        field: this.field,
        params: {
          min: this.params.min.value,
          gte: this.params.gte.value,
          max: this.params.max.value,
          lte: this.params.lte.value,
        },
      } as F;
    }

    get errors(): FieldError[] {
      return [
        ...this.params.min.errors,
        ...this.params.gte.errors,
        ...this.params.max.errors,
        ...this.params.lte.errors,
      ];
    }

    validate(): boolean {
      return validateAll(this.params.min, this.params.gte, this.params.max, this.params.lte);
    }
  }

  export class IntRangeFilterState extends NumericRangeFilterState<IntRangeFilter> {
    readonly type = 'int-range';

    constructor(
      field: string,
      params?: MaybeWrapped<Partial<NumericRangeFilterParams>>,
      enumDef?: NumericEnumOption[] | Record<string, number>,
    ) {
      super(field, int().required(), params, enumDef);
    }
  }

  export class FloatRangeFilterState extends NumericRangeFilterState<FloatRangeFilter> {
    readonly type = 'float-range';

    constructor(
      field: string,
      params?: MaybeWrapped<Partial<NumericRangeFilterParams>>,
      enumDef?: NumericEnumOption[] | Record<string, number>,
    ) {
      super(field, float().required(), params, enumDef);
    }
  }
</script>

<script lang="ts" generics="F extends FloatRangeFilter | IntRangeFilter">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { NumericField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: NumericRangeFilterProps<F> = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    {@render op(filter.params.gte, '>=', '>')}
    <NumericField id={`${id}__min`} field={filter.params.min} />
    {@render op(filter.params.lte, '<=', '<')}
    <NumericField id={`${id}__max`} field={filter.params.max} />
  {/snippet}
</Container>

{#snippet op(field: BooleanFieldState, on: string, off: string)}
  <InputGroup.Button size="sm" class="w-8 rounded-none font-mono font-bold" onclick={field.toggle}>
    {field.input ? on : off}
  </InputGroup.Button>
{/snippet}
