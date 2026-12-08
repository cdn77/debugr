<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { StringFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type StringFilterProps = {
    id?: string;
    params: RemoteFormFields<StringFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { StringField, StringFieldFlags } from '../../fields/index.ts';
  import { StringOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: StringFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <StringOperatorPicker id={`${id}__operator`} field={params.operator} class="order-first" />
    {#if params.operator.value() === 'regexp'}
      <InputGroup.Addon>
        <code>/^(</code>
      </InputGroup.Addon>
    {/if}
    <StringField id={`${id}__value`} field={params.value} />
    {#if params.operator.value() === 'regexp'}
      <InputGroup.Addon align="inline-end">
        <code>)$/</code>
      </InputGroup.Addon>
    {/if}
    <StringFieldFlags
      id={`${id}__flags`}
      flags={params.flags}
      showFlags={params.operator.value() === 'regexp'}
      caseInsensitive={params.caseInsensitive}
      class="rounded-none"
    />
  {/snippet}
</Container>
