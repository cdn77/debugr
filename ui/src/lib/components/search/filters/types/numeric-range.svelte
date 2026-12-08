<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FloatRangeFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type NumericRangeFilterProps = {
    id?: string;
    params: RemoteFormFields<FloatRangeFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import type { RemoteFormField } from '$app/server';
  import { getFieldContext } from '../../context.svelte.ts';
  import { NumericField } from '../../fields/index.ts';
  import Container from './container.svelte';

  const context = getFieldContext(false);
  let { params, ...rest }: NumericRangeFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    {@render op(params.gte, '>=', '>')}
    <NumericField id={`${id}__min`} field={params.min} enum={context?.enumDefinition} />
    {@render op(params.lte, '<=', '<')}
    <NumericField id={`${id}__max`} field={params.max} enum={context?.enumDefinition} />
  {/snippet}
</Container>

{#snippet op(field: RemoteFormField<boolean>, on: string, off: string)}
  <InputGroup.Button
    variant="ghost"
    size="sm"
    class="w-8 rounded-r-none font-mono font-bold"
    onclick={() => {
      field.set(!field.value());
    }}
  >
    {field.value() ? on : off}
  </InputGroup.Button>
  {#if field.value()}
    <input {...field.as('hidden', true)} />
  {/if}
{/snippet}
