<script module lang="ts">
  import type { HttpRequestData } from '@debugr/elastic-common';

  export type HttpRequestProps = {
    data: HttpRequestData;
    minimal?: boolean;
  };
</script>

<script lang="ts">
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleIcon,
    CollapsibleTrigger,
  } from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import Meta from './meta.svelte';

  let { data, minimal }: HttpRequestProps = $props();
  let { method, uri, headers, ip } = $derived(data);
</script>

<p class="font-mono">
  <strong class="uppercase">{method}</strong>
  {uri}
</p>

{#if !minimal}
  {#if headers && Object.keys(headers).length}
    <Collapsible>
      <CollapsibleTrigger>
        Headers:
        <CollapsibleIcon />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <DataView data={headers} />
      </CollapsibleContent>
    </Collapsible>
  {/if}

  <Meta values={{ 'Remote IP': ip }} />
{/if}
