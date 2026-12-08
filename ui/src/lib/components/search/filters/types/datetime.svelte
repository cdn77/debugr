<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { DateTimeFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type DateTimeFilterProps = {
    id?: string;
    params: RemoteFormFields<DateTimeFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { DateTimeField } from '../../fields/index.ts';
  import { OrdinalOperatorPicker } from '../../operators/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: DateTimeFilterProps = $props();
  const initial = new Date();
  initial.setMinutes(15 * Math.round(initial.getMinutes() / 15), 0, 0);
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <OrdinalOperatorPicker id={`${id}__operator`} field={params.operator} />
    <DateTimeField {id} field={params.value} defaultValue={initial.toJSON()} />
  {/snippet}
</Container>
