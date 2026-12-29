<script module lang="ts">
  import type { StringEnumOption } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { KeyValueFilter, KeyValueFilterParams } from '#lib/common/search.ts';
  import {
    BooleanFieldState,
    refine,
    type FieldError,
    type MaybeWrapped,
    normalizeEnumOptions,
    SingleSelectFieldState,
    string,
    StringFieldState,
    unwrap,
  } from '../../fields/index.ts';
  import { KeyValOperatorFieldState } from '../../operators/index.ts';
  import { validateAll } from './utils.ts';

  export type KeyValFilterProps = {
    id?: string;
    filter: KeyValueFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class KeyValueFilterState {
    readonly type = 'key-value';
    readonly params: {
      key: StringFieldState | SingleSelectFieldState<string, string>;
      operator: KeyValOperatorFieldState;
      value: StringFieldState<string | undefined>;
      flags: StringFieldState<string | undefined>;
      caseInsensitive: BooleanFieldState;
    };

    private readonly normalizeKey: (key: string) => string;

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<KeyValueFilterParams>>,
      enumDef?: StringEnumOption[] | Record<string, string> | string[],
      keyNorm?: 'lower' | 'upper',
    ) {
      const init = $derived(unwrap(params));

      this.normalizeKey =
        keyNorm === 'upper'
          ? (key) => key.toUpperCase()
          : keyNorm === 'lower'
            ? (key) => key.toLowerCase()
            : (key) => key;

      const keyItems = enumDef ? normalizeEnumOptions(enumDef) : undefined;
      const valueMapper = refine(string(), (value) => {
        if (this.params.operator.input !== 'exists' && !value?.length) {
          throw new Error('Please enter a value');
        }

        return value;
      });

      this.params = {
        key: keyItems
          ? new SingleSelectFieldState(keyItems, undefined, undefined, () => init?.key)
          : StringFieldState.required(() => init?.key),
        operator: new KeyValOperatorFieldState(() => init?.operator ?? 'exists'),
        value: new StringFieldState(valueMapper, () => init?.value),
        flags: StringFieldState.optional(() => init?.flags),
        caseInsensitive: new BooleanFieldState(() => init?.caseInsensitive),
      };
    }

    get filter(): KeyValueFilter {
      return {
        type: 'key-value',
        field: this.field,
        params: {
          key: this.normalizeKey(this.params.key.value),
          operator: this.params.operator.value,
          value: this.params.value.value,
          flags: this.params.flags.value,
          caseInsensitive: this.params.caseInsensitive.value,
        },
      };
    }

    get errors(): FieldError[] {
      return [
        ...this.params.key.errors,
        ...this.params.operator.errors,
        ...this.params.value.errors,
        ...this.params.flags.errors,
        ...this.params.caseInsensitive.errors,
      ];
    }

    validate(): boolean {
      return validateAll(
        this.params.key,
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
  import { KeyValOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: KeyValFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <StringField
      id={`${id}__key`}
      field={filter.params.key}
      class="order-first"
      placeholder="name..."
    />
    <KeyValOperatorPicker
      id={`${id}__operator`}
      field={filter.params.operator}
      class="order-first"
    />
    {#if filter.params.operator.input === 'regexp'}
      <InputGroup.Addon>
        <code>/^(</code>
      </InputGroup.Addon>
    {/if}
    {#if filter.params.operator.input !== 'exists'}
      <StringField id={`${id}__value`} field={filter.params.value} placeholder="value..." />
    {/if}
    {#if filter.params.operator.input === 'regexp'}
      <InputGroup.Addon align="inline-end">
        <code>)$/</code>
      </InputGroup.Addon>
    {/if}
    {#if filter.params.operator.input !== 'exists'}
      <StringFieldFlags
        id={`${id}__flags`}
        flags={filter.params.flags}
        showFlags={filter.params.operator.input === 'regexp'}
        caseInsensitive={filter.params.caseInsensitive}
        class="rounded-none"
      />
    {/if}
  {/snippet}
</Container>
