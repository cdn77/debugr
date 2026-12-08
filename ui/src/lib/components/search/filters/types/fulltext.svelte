<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FulltextFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type FulltextFilterProps = {
    id?: string;
    params: RemoteFormFields<FulltextFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { StringField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: FulltextFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <StringField id={`${id}__value`} field={params.value} placeholder="Fulltext" />
  {/snippet}
</Container>
