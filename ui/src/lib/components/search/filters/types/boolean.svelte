<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { BooleanFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type BooleanFilterProps = {
    id?: string;
    params: RemoteFormFields<BooleanFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { BooleanField } from '#lib/components/search/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: BooleanFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <BooleanField {id} field={params.value} />
  {/snippet}
</Container>
