<script module lang="ts">
  import type { EnumDefinition } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { RemoteFormField } from '$app/server';

  export type StringFieldProps = {
    id?: string;
    field: RemoteFormField<string>;
    class?: ClassValue;
    placeholder?: string;
    normalize?: 'lower' | 'upper';
    enum?: EnumDefinition;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Select from '#lib/components/ui/select/index.ts';
  import { cn } from '#lib/utils.ts';
  import { createIssueTarget } from '../issues.svelte';
  import { selectClasses } from '../select.svelte';
  import { normalizeEnumOptions } from '../utils.ts';

  const defaultId = $props.id();
  let {
    id = defaultId,
    field,
    class: className,
    placeholder,
    normalize,
    enum: enumDef,
  }: StringFieldProps = $props();

  const issues = createIssueTarget(() => field.issues());
  let { name, defaultValue, 'aria-invalid': ariaInvalid } = $derived(field.as('text'));
  let [options] = $derived(enumDef ? normalizeEnumOptions(enumDef) : []);

  function get() {
    return field.value();
  }

  function set(v?: string): void {
    field.set(
      normalize === 'upper' ? v?.toUpperCase() : normalize === 'lower' ? v?.toLowerCase() : v,
    );
  }
</script>

{#if options}
  <Select.Root type="single" items={options} bind:value={get, set}>
    <Select.Trigger class={cn(selectClasses, className)}>
      {@render input('w-24')}
    </Select.Trigger>
    <Select.Content class="min-w-max">
      {#each options as option (option.value)}
        <Select.Item {...option} class="pr-8" />
      {/each}
    </Select.Content>
  </Select.Root>
{:else}
  {@render input(cn('w-24', className))}
{/if}

<input type="hidden" {name} value={get()} />

{#snippet input(cls?: string)}
  <InputGroup.Input
    {id}
    bind:value={get, set}
    {defaultValue}
    aria-invalid={ariaInvalid}
    class={cls}
    {placeholder}
    {...issues}
  />
{/snippet}
