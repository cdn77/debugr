<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FieldError } from '../../fields/index.ts';

  export type FilterContainerProps = {
    id?: string;
    errors?: FieldError[];
    class?: ClassValue;
    children?: Snippet<[{ id: string }]>;
    addon?: Snippet;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { getFieldContext } from '../../context.svelte.ts';

  const context = getFieldContext(false);
  const defaultId = $props.id();
  let {
    id = defaultId,
    errors = [],
    class: className,
    children,
    addon,
  }: FilterContainerProps = $props();
</script>

<div class="flex flex-col items-start gap-1">
  <InputGroup.Root {id} class={cn(className)}>
    {#if context}
      <InputGroup.Addon align="inline-start" class="pr-2">
        <InputGroup.Text class="text-nowrap">{context.label}</InputGroup.Text>
      </InputGroup.Addon>
    {/if}
    {@render children?.({ id })}
    {@render addon?.()}
  </InputGroup.Root>
  {#each errors as error}
    <p class="text-xs text-destructive">{error.message}</p>
  {/each}
</div>
