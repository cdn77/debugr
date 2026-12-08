<script module lang="ts">
  import type { SqlQueryData } from '@debugr/elastic-common';

  export type SqlQueryProps = {
    data: SqlQueryData;
    minimal?: boolean;
  };

  function ms(value?: number | null): string | undefined {
    return value !== undefined && value !== null ? `${value} ms` : undefined;
  }
</script>

<script lang="ts">
  import { CodeBlock } from '#lib/components/ui/code-block/index.ts';
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import { cn } from '#lib/utils.ts';
  import Meta from './meta.svelte';

  let { data, minimal }: SqlQueryProps = $props();
  let { query, affectedRows, rows, time, error, parameters } = $derived(data);
  let content = $derived(Array.isArray(query) ? query.join('') : (query ?? ''));
</script>

<CodeBlock
  {content}
  format
  lang="sql"
  class={cn(minimal && '[&_[data-slot=properly-scrollable]]:max-h-10')}
/>

{#if !minimal}
  {#if parameters?.length}
    <Collapsible>
      <div class="flex items-center gap-2">
        Parameters:
        <CollapsibleTrigger />
      </div>
      <CollapsibleContent class="mt-2">
        <DataView data={parameters} />
      </CollapsibleContent>
    </Collapsible>
  {/if}

  {#if error?.length}
    <p class="text-red-600">{error}</p>
  {/if}

  <Meta
    values={{ Time: ms(Array.isArray(time) ? time[0] : time), Rows: rows, Affected: affectedRows }}
  />
{/if}
