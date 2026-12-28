<script module lang="ts">
  import type { ClassValue } from 'cn';
  import { SingleSelectFieldState } from '../select-state.svelte.ts';
  import type { StringFieldState } from './string-state.svelte.ts';

  export type StringFieldProps<T extends string | undefined> = {
    id?: string;
    field: StringFieldState<T> | SingleSelectFieldState<T, string>;
    class?: ClassValue;
    placeholder?: string;
  };
</script>

<script lang="ts" generics="T extends string | undefined">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Select from '#lib/components/ui/select/index.ts';
  import { cn } from '#lib/utils.ts';
  import { selectClasses } from '../select.svelte';
  import { invalidClasses } from '../utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className, placeholder }: StringFieldProps<T> = $props();
</script>

{#if field instanceof SingleSelectFieldState}
  <Select.Root type="single" items={field.items} bind:value={field.selection}>
    <Select.Trigger class={cn(selectClasses, className)} onblur={field.props.onblur}>
      {@render input()}
    </Select.Trigger>
    <Select.Content class="min-w-max">
      {#each field.items as item (item.value)}
        <Select.Item {...item} class="pr-8" />
      {/each}
    </Select.Content>
  </Select.Root>
{:else}
  {@render input(className)}
{/if}

{#snippet input(className?: ClassValue)}
  <InputGroup.Input
    {id}
    bind:value={field.input}
    class={cn(invalidClasses, 'w-24 placeholder:italic', className)}
    {placeholder}
    {...field.props}
  />
{/snippet}
