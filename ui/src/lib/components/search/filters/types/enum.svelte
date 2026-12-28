<script module lang="ts">
  import type { EnumDefinition } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { EnumFilter, EnumFilterParams } from '#lib/common/search.ts';
  import {
    type FieldError,
    type MaybeWrapped,
    MultiSelectFieldState,
    normalizeEnumOptions,
    unwrap,
  } from '../../fields/index.ts';
  import { OrdinalOperatorFieldState } from '../../operators/index.ts';
  import { validateAll } from './utils.ts';

  export type EnumFilterProps = {
    id?: string;
    filter: EnumFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class EnumFilterState {
    readonly type = 'enum';
    readonly params: {
      operator: OrdinalOperatorFieldState;
      values: MultiSelectFieldState<string | number, string | number>;
    };

    private readonly numeric: boolean;

    constructor(
      readonly field: string,
      definition: EnumDefinition,
      params?: MaybeWrapped<Partial<EnumFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      const options = normalizeEnumOptions(definition);
      this.numeric = typeof options[0]?.value === 'number';

      this.params = {
        operator: new OrdinalOperatorFieldState(() => init?.operator ?? 'eq'),
        values: new MultiSelectFieldState(options, undefined, undefined, () => init?.values),
      };
    }

    get showOperator(): boolean {
      return this.numeric && this.params.values.selection.length < 2;
    }

    get filter(): EnumFilter {
      return {
        type: 'enum',
        field: this.field,
        params: {
          operator: this.params.operator.value,
          values: this.params.values.value,
        },
      };
    }

    get errors(): FieldError[] {
      return [...this.params.operator.errors, ...this.params.values.errors];
    }

    validate(): boolean {
      return validateAll(this.params.operator, this.params.values);
    }
  }
</script>

<script lang="ts">
  import { Select } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: EnumFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker
      id={`${id}__operator`}
      field={filter.params.operator}
      class={[!filter.showOperator && 'hidden']}
    />
    <Select id={`${id}__values`} field={filter.params.values} />
  {/snippet}
</Container>
