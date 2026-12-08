<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { IpFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type IpFilterProps = {
    id?: string;
    params: RemoteFormFields<IpFilterParams>;
    class?: ClassValue;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { StringField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: IpFilterProps = $props();
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <StringField id={`${id}__value`} field={params.value} />
  {/snippet}
</Container>
