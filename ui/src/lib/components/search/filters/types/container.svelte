<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';

  export type FilterContainerProps = {
    id?: string;
    class?: ClassValue;
    children?: Snippet<[{ id: string }]>;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import { createIssueTarget } from '#lib/components/search/fields/issues.svelte';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { getFieldContext } from '../../context.svelte.ts';

  const context = getFieldContext(false);
  const issues = createIssueTarget(() => context?.issues);
  const defaultId = $props.id();
  let { id = defaultId, class: className, children, addon }: FilterContainerProps = $props();
</script>

<InputGroup.Root {id} class={cn(className)} {...issues}>
  {#if context}
    <InputGroup.Addon align="inline-start">
      <InputGroup.Text class="text-nowrap">{context.label}</InputGroup.Text>
    </InputGroup.Addon>
  {/if}
  {@render children?.({ id })}
  {@render addon?.()}
</InputGroup.Root>
