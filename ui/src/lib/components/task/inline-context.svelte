<script module lang="ts">
  export type ContextProps = {
    context: Record<string, any>;
  };
</script>

<script lang="ts">
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';

  let { context }: ContextProps = $props();
</script>

{#if Object.keys(context).length}
  <Collapsible>
    <div class="flex items-center gap-2 text-xs text-gray-500">
      <strong>Context:</strong>
      <CollapsibleTrigger />
    </div>
    <CollapsibleContent class="mt-2">
      <DataView data={context} />
    </CollapsibleContent>
  </Collapsible>
{/if}
