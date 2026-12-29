<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { StringFilter, StringFilterParams } from '#lib/common/search.ts';
  import {
    BooleanFieldState,
    type FieldError,
    type MaybeWrapped,
    StringFieldState,
    unwrap,
  } from '../../fields/index.ts';
  import { StringOperatorFieldState } from '../../operators/index.ts';
  import { validateAll } from './utils.ts';

  export type StringFilterProps = {
    id?: string;
    filter: StringFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class StringFilterState {
    readonly type = 'string';
    readonly params: {
      operator: StringOperatorFieldState;
      value: StringFieldState;
      flags: StringFieldState<string | undefined>;
      caseInsensitive: BooleanFieldState;
    };

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<StringFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        operator: new StringOperatorFieldState(() => init?.operator ?? 'eq'),
        value: StringFieldState.required(() => init?.value),
        flags: StringFieldState.optional(() => init?.flags),
        caseInsensitive: new BooleanFieldState(() => init?.caseInsensitive),
      };
    }

    get filter(): StringFilter {
      return {
        type: 'string',
        field: this.field,
        params: {
          operator: this.params.operator.value,
          value: this.params.value.value,
          flags: this.params.flags.value,
          caseInsensitive: this.params.caseInsensitive.value,
        },
      };
    }

    get errors(): FieldError[] {
      return [
        ...this.params.operator.errors,
        ...this.params.value.errors,
        ...this.params.flags.errors,
        ...this.params.caseInsensitive.errors,
      ];
    }

    validate(): boolean {
      return validateAll(
        this.params.operator,
        this.params.value,
        this.params.flags,
        this.params.caseInsensitive,
      );
    }
  }
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { StringField, StringFieldFlags } from '../../fields/index.ts';
  import { StringOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: StringFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <StringOperatorPicker
      id={`${id}__operator`}
      field={filter.params.operator}
      class="order-first"
    />
    {#if filter.params.operator.input === 'regexp'}
      <InputGroup.Addon>
        <code>/^(</code>
      </InputGroup.Addon>
    {/if}
    <StringField id={`${id}__value`} field={filter.params.value} />
    {#if filter.params.operator.input === 'regexp'}
      <InputGroup.Addon align="inline-end">
        <code>)$/</code>
      </InputGroup.Addon>
    {/if}
    <StringFieldFlags
      id={`${id}__flags`}
      flags={filter.params.flags}
      showFlags={filter.params.operator.input === 'regexp'}
      caseInsensitive={filter.params.caseInsensitive}
      class="rounded-none"
    />
  {/snippet}
</Container>
