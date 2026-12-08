<script module lang="ts">
  import type { HttpResponseData } from '@debugr/elastic-common';

  export type HttpResponseProps = {
    data: HttpResponseData;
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

  let { data, minimal }: HttpResponseProps = $props();
  let { status, headers } = $derived(data);
</script>

<p class="font-mono">
  HTTP <strong class="uppercase">{status}</strong>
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
{/if}
