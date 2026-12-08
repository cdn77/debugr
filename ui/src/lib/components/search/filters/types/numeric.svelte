<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FloatFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type NumericFilterProps = {
    id?: string;
    params: RemoteFormFields<FloatFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { NumericField } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: NumericFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker id={`${id}__operator`} field={params.operator} />
    <NumericField id={`${id}__value`} field={params.value} />
  {/snippet}
</Container>
