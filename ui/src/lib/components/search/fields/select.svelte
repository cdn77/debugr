<script module lang="ts">
  import type { ClassValue } from 'cn';
  import { buttonVariants } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';
  import type { SelectFieldState } from './select-state.svelte.ts';
  import { invalidClasses } from './utils.ts';

  export const selectClasses = cn(
    buttonVariants({ variant: 'ghost', size: 'sm' }),
    'rounded-none shadow-none ring-0 focus-visible:ring-0',
    invalidClasses,
  );

  export type SelectProps<T, I> = {
    id?: string;
    field: SelectFieldState<T, I>;
    class?: ClassValue;
    itemClass?: ClassValue;
  };
</script>

<script lang="ts" generics="T, I">
  import * as Select from '#lib/components/ui/select/index.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className, itemClass }: SelectProps<T, I> = $props();
</script>

{#if field.multiple}
  <Select.Root type="multiple" items={field.items} bind:value={field.selection}>
    {@render content()}
  </Select.Root>
{:else}
  <Select.Root type="single" items={field.items} bind:value={field.selection}>
    {@render content()}
  </Select.Root>
{/if}

{#snippet content()}
  <Select.Trigger {id} class={cn(selectClasses, className)} {...field.props}>
    <Select.Value placeholder="select..." />
  </Select.Trigger>
  <Select.Content class="min-w-max">
    {#each field.items as item (item.value)}
      <Select.Item {...item} class={cn('pr-8', itemClass)} />
    {/each}
  </Select.Content>
{/snippet}
