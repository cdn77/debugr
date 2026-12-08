<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { DateTimeRangeFilterParams } from '#lib/common/search.ts';
  import type { RemoteFormFields } from '$app/server';

  export type DateTimeRangeFilterProps = {
    id?: string;
    class?: ClassValue;
    params: RemoteFormFields<DateTimeRangeFilterParams>;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { DateTimeRangeField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { params, ...rest }: DateTimeRangeFilterProps = $props();
  const until = new Date();
  const since = new Date(until.getTime() - 604_800_000);

  until.setMinutes(60 * Math.ceil(until.getMinutes() / 60), 0, 0);
  since.setMinutes(60 * Math.ceil(since.getMinutes() / 60), 0, 0);
</script>

<Container {...rest}>
  {#snippet children({ id })}
    <DateTimeRangeField
      id={`${id}__range`}
      class="order-1"
      since={params.since}
      until={params.until}
      defaultSince={since.toJSON()}
      defaultUntil={until.toJSON()}
    />
  {/snippet}
</Container>
