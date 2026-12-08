<script module lang="ts">
  import { CalendarDateTime } from '@internationalized/date';
  import type { ClassValue } from 'cn';
  import type { RemoteFormField } from '$app/server';

  export type DateTimeFieldProps = {
    id?: string;
    field: RemoteFormField<string>;
    defaultValue?: string;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { Calendar } from '#lib/components/ui/calendar/index.ts';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Popover from '#lib/components/ui/popover/index.ts';
  import { cn } from '#lib/utils.ts';
  import { createIssueTarget } from '../issues.svelte';
  import TimeSelector from './time-selector.svelte';
  import { formatValue, formatLabel, parseDateTime } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, defaultValue, class: className }: DateTimeFieldProps = $props();

  const issues = createIssueTarget(() => field.issues());
  let { 'aria-invalid': ariaInvalid } = $derived(field.as('datetime-local', defaultValue));
  let value = $derived(parseDateTime(field.value() ?? defaultValue));

  function get(): CalendarDateTime | undefined {
    return value;
  }

  function set(value?: CalendarDateTime): void {
    if (value) {
      field.set(formatValue(value));
    }
  }
</script>

<div
  class={cn(
    'flex h-full items-center first:-ml-1 first:[&_[data-slot=input-group-control]]:rounded-l',
    className,
  )}
>
  <Popover.Root>
    <InputGroup.Addon>
      <Popover.Trigger
        id={`${id}__date`}
        class={cn(
          'w-32 justify-center rounded-none border-0 bg-transparent px-1.5 text-center font-normal',
          'shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
          'tabular-nums data-[empty=true]:text-muted-foreground',
        )}
        data-slot="input-group-control"
        data-empty={!value}
        aria-invalid={ariaInvalid}
      >
        {#snippet child({ props })}
          <InputGroup.Button size="sm" {...props} {...issues}>
            {formatLabel('Select date and time...', value)}
          </InputGroup.Button>
        {/snippet}
      </Popover.Trigger>
    </InputGroup.Addon>
    <Popover.Content class="grid w-auto grid-cols-[min-content_min-content] gap-0 p-0 pr-3">
      <Calendar type="single" bind:value={get, set} initialFocus />
      <TimeSelector id={`${id}__time`} label="Time" bind:value={get, set} />
    </Popover.Content>
  </Popover.Root>

  {#if value}
    <input {...field.as('hidden', formatValue(value))} />
  {/if}
</div>
