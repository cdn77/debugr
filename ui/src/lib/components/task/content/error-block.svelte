<script module lang="ts">
  export type ErrorBlockProps = {
    message?: string[] | string | null;
    stack?: string[] | string | null;
    code?: string[] | string | null;
  };
</script>

<script lang="ts">
  import * as Collapsible from '#lib/components/ui/collapsible/index.ts';
  import { InlineDataView } from '#lib/components/ui/data-view/index.ts';
  import { str } from './utils.ts';

  let { message, stack, code }: ErrorBlockProps = $props();
</script>

{#if stack?.length}
  <Collapsible.Root>
    <Collapsible.Trigger>
      {@render errorMsg(message)}
      <Collapsible.Icon class="ml-1" />
    </Collapsible.Trigger>
    <Collapsible.Content
      class="py-1 pl-2 text-xs whitespace-pre-line text-gray-500 dark:text-gray-400"
    >
      {str(stack, '\n\n')}
    </Collapsible.Content>
  </Collapsible.Root>
{:else}
  {@render errorMsg(message)}
{/if}

{#if code?.length}
  <div class="mt-1">
    Code:
    <InlineDataView data={code} />
  </div>
{/if}

{#snippet errorMsg(message?: string[] | string | null)}
  <span class="whitespace-pre-line text-red-600">
    {str(message ?? 'Unknown error', '\n')}
  </span>
{/snippet}
