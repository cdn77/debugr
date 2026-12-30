<script module lang="ts">
  import type { GraphqlRequestData } from '@debugr/elastic-common';

  export type GraphqlRequestProps = {
    data: GraphqlRequestData;
    minimal?: boolean;
  };
</script>

<script lang="ts">
  import { CodeBlock } from '#lib/components/ui/code-block/index.ts';
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleIcon,
    CollapsibleTrigger,
  } from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import Meta from './meta.svelte';
  import { arr } from './utils.ts';

  let { data, minimal }: GraphqlRequestProps = $props();
  let { type, operations, operationName, document, variables } = $derived(data);
  let doc = $derived(Array.isArray(document) ? document.join('\n') : (document ?? undefined));
</script>

<p class="font-mono">
  <strong>{type}</strong>
  {operationName}
</p>

{#if !minimal}
  {#if doc !== undefined}
    <Collapsible>
      <CollapsibleTrigger>
        Body:
        <CollapsibleIcon />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <CodeBlock content={doc} format lang="graphql" />
      </CollapsibleContent>
    </Collapsible>
  {/if}

  {#if variables && Object.keys(variables).length}
    <Collapsible>
      <CollapsibleTrigger>
        Variables:
        <CollapsibleIcon />
      </CollapsibleTrigger>
      <CollapsibleContent class="mt-2">
        <DataView data={variables} />
      </CollapsibleContent>
    </Collapsible>
  {/if}

  {#if operations?.length}
    {let ops = $derived(arr(operations))}
    <Meta values={{ [`Operation${ops.length > 1 ? 's' : ''}`]: ops.join(', ') }} />
  {/if}
{/if}
