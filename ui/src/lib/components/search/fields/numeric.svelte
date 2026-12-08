<script module lang="ts">
  import type { EnumDefinition } from '@debugr/elastic-common';
  import type { ClassValue } from 'cn';
  import type { RemoteFormField } from '$app/server';

  export type NumericFieldProps = {
    id?: string;
    field: RemoteFormField<number>;
    enum?: EnumDefinition;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Select from '#lib/components/ui/select/index.ts';
  import { cn } from '#lib/utils.ts';
  import { createIssueTarget } from './issues.svelte';
  import { selectClasses } from './select.svelte';
  import { normalizeEnumOptions } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, enum: enumDef, class: className }: NumericFieldProps = $props();
  let [options] = $derived(enumDef ? normalizeEnumOptions(enumDef) : []);
  const issues = createIssueTarget(() => field.issues());

  function get(): string | undefined {
    return field.value() as any;
  }

  function set(value?: string): void {
    field.set(value as number | undefined);
  }
</script>

{#if options}
  <Select.Root type="single" items={options} bind:value={get, set}>
    <Select.Trigger class={cn(selectClasses, className)}>
      <InputGroup.Input {id} {...field.as('number')} {...issues} class="w-16 text-end" />
    </Select.Trigger>
    <Select.Content class="min-w-max">
      {#each options as option (option.value)}
        <Select.Item {...option} class="pr-8" />
      {/each}
    </Select.Content>
  </Select.Root>
{:else}
  <InputGroup.Input
    {id}
    {...field.as('number')}
    {...issues}
    class={cn('w-16 text-end', className)}
  />
{/if}
