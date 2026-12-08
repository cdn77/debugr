<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { KeyValueFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type KeyValFilterProps = {
    id?: string;
    params: RemoteFormFields<KeyValueFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { getFieldContext } from '../../context.svelte.ts';
  import { StringField, StringFieldFlags } from '../../fields/index.ts';
  import { KeyValOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  const context = getFieldContext(false);
  let { params, ...rest }: KeyValFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <StringField
      id={`${id}__key`}
      field={params.key}
      class="order-first"
      placeholder="key..."
      enum={context?.enumDefinition}
      normalize={context?.keys}
    />
    <KeyValOperatorPicker id={`${id}__operator`} field={params.operator} class="order-first" />
    {#if params.operator.value() === 'regexp'}
      <InputGroup.Addon>
        <code>/^(</code>
      </InputGroup.Addon>
    {/if}
    {#if params.operator.value() !== 'exists'}
      <StringField id={`${id}__value`} field={params.value} placeholder="value..." />
    {/if}
    {#if params.operator.value() === 'regexp'}
      <InputGroup.Addon align="inline-end">
        <code>)$/</code>
      </InputGroup.Addon>
    {/if}
    {#if params.operator.value() !== 'exists'}
      <StringFieldFlags
        id={`${id}__flags`}
        flags={params.flags}
        showFlags={params.operator.value() === 'regexp'}
        caseInsensitive={params.caseInsensitive}
        class="rounded-none"
      />
    {/if}
  {/snippet}
</Container>
