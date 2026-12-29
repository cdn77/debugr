<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { NumericFieldState } from './numeric-state.svelte.ts';
  import { SingleSelectFieldState } from './select-state.svelte.ts';

  export type NumericFieldProps<T extends number | undefined> = {
    id?: string;
    field: NumericFieldState<T> | SingleSelectFieldState<T, number>;
    class?: ClassValue;
  };
</script>

<script lang="ts" generics="T extends number | undefined">
  import { invalidClasses } from '#lib/components/search/index.ts';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Select from '#lib/components/ui/select/index.ts';
  import { cn } from '#lib/utils.ts';
  import { selectClasses } from './select.svelte';
  import { invalidReset } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: NumericFieldProps<T> = $props();
</script>

{#if field instanceof SingleSelectFieldState}
  <Select.Root type="single" items={field.items} bind:value={field.selection}>
    <Select.Trigger class={cn(selectClasses, className)} {...field.props}>
      <InputGroup.Input
        type="number"
        {id}
        bind:value={field.input}
        onblur={field.props.onblur}
        class={cn(invalidReset, 'w-16 text-end')}
      />
    </Select.Trigger>
    <Select.Content class="min-w-max">
      {#each field.items as item (item.value)}
        <Select.Item {...item} class="pr-8" />
      {/each}
    </Select.Content>
  </Select.Root>
{:else}
  <InputGroup.Input
    {id}
    type="number"
    bind:value={field.input}
    {...field.props}
    class={cn(invalidClasses, 'w-16 text-end')}
  />
{/if}
