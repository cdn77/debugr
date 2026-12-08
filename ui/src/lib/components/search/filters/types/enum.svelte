<script module lang="ts">
  import type { EnumDefinition, StringEnumOption, NumericEnumOption } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { EnumFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type EnumFilterProps = {
    id?: string;
    params: RemoteFormFields<EnumFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import type { RemoteFormField } from '$app/server';
  import { getFieldContext } from '../../context.svelte.ts';
  import { normalizeEnumOptions, Select } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  const context = getFieldContext();

  if (!context.enumDefinition) {
    throw new Error(`Invalid enum field context in field ${context.field}`);
  }

  let { params, ...rest }: EnumFilterProps = $props();
  let [options, numeric] = $derived(normalizeEnumOptions(context.enumDefinition));
  let operator = $derived(numeric && (params.values.value()?.length ?? 0) < 2);
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker
      id={`${id}__operator`}
      field={params.operator}
      class={[!operator && 'hidden']}
    />
    <Select
      multiple
      id={`${id}__values`}
      {options}
      field={params.values as unknown as RemoteFormField<string[]>}
    />
  {/snippet}
</Container>
