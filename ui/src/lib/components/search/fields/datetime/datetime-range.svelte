<script module lang="ts">
  import {
    CalendarDateTime,
    type DateValue,
    Time,
    toCalendarDateTime,
    toTime,
  } from '@internationalized/date';
  import type { ClassValue } from 'cn';
  import type { RemoteFormField } from '$app/server';

  export type DateTimeRangeFieldProps = {
    id?: string;
    since: RemoteFormField<string>;
    until: RemoteFormField<string>;
    defaultSince?: string;
    defaultUntil?: string;
    class?: ClassValue;
  };

  function combine(date: DateValue, time?: CalendarDateTime | Time): CalendarDateTime;
  function combine(date?: DateValue, time?: CalendarDateTime | Time): CalendarDateTime | undefined;
  function combine(date?: DateValue, time?: CalendarDateTime | Time): CalendarDateTime | undefined {
    return date && toCalendarDateTime(date, time ?? new Time(12));
  }
</script>

<script lang="ts">
  import { toCalendarDate } from '@internationalized/date';
  import type { DateRange } from 'bits-ui';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Popover from '#lib/components/ui/popover/index.ts';
  import { RangeCalendar } from '#lib/components/ui/range-calendar/index.ts';
  import { cn } from '#lib/utils.ts';
  import { createIssueTarget } from '../issues.svelte';
  import TimeSelector from './time-selector.svelte';
  import { formatValue, formatLabel, parseDateTime } from './utils.ts';

  const defaultId = $props.id();
  let {
    id = defaultId,
    since: sinceField,
    until: untilField,
    defaultSince,
    defaultUntil,
    class: className,
  }: DateTimeRangeFieldProps = $props();

  const issues = createIssueTarget(() => [
    ...(sinceField.issues() ?? []),
    ...(untilField.issues() ?? []),
  ]);
  let { 'aria-invalid': sinceInvalid } = $derived(sinceField.as('datetime-local', defaultSince));
  let { 'aria-invalid': untilInvalid } = $derived(untilField.as('datetime-local', defaultUntil));
  let touched = false;
  let since = $derived(parseDateTime(sinceField.value() ?? (!touched ? defaultSince : undefined)));
  let until = $derived(parseDateTime(untilField.value() ?? (!touched ? defaultUntil : undefined)));
  let range: DateRange = $derived({
    start: since && toCalendarDate(since),
    end: until && toCalendarDate(until),
  });

  // svelte-ignore state_referenced_locally
  let lastUntilTime = until && toTime(until);

  function setSince(value?: CalendarDateTime): void {
    touched = true;

    if (!untilField.value() && until) {
      untilField.set(formatValue(until));
      lastUntilTime = toTime(until);
    }

    sinceField.set(formatValue(value));
  }

  function setUntil(value?: CalendarDateTime): void {
    touched = true;

    if (!sinceField.value() && since) {
      sinceField.set(formatValue(since));
    }

    untilField.set(formatValue(value));
    lastUntilTime = value && toTime(value);
  }

  function setRange(rng?: DateRange): void {
    touched = true;

    const untilTime = !until && rng?.end ? lastUntilTime : until;
    sinceField.set(formatValue(combine(rng?.start, since)));
    untilField.set(formatValue(combine(rng?.end, untilTime)));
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
          'justify-start rounded-none border-0 bg-transparent px-1.5 text-start font-normal tabular-nums shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
        )}
        data-slot="input-group-control"
        aria-invalid={sinceInvalid || untilInvalid}
      >
        {#snippet child({ props })}
          <InputGroup.Button size="sm" {...props} {...issues}>
            <span
              class="w-32 text-center data-[empty=true]:text-muted-foreground"
              data-empty={!since}
            >
              {formatLabel('Select start', since)}
            </span>
            <span class="px-1">&mdash;</span>
            <span
              class="w-32 text-center data-[empty=true]:text-muted-foreground"
              data-empty={!until}
            >
              {formatLabel('Select end', until)}
            </span>
          </InputGroup.Button>
        {/snippet}
      </Popover.Trigger>
    </InputGroup.Addon>
    <Popover.Content
      class="grid w-auto grid-cols-[min-content_min-content_min-content] gap-0 p-0 pr-3"
    >
      <RangeCalendar bind:value={() => range, setRange} />
      <TimeSelector
        id={`${id}__since`}
        label="Start"
        bind:value={() => since, setSince}
        max={until}
        class="grow"
      />
      <TimeSelector
        id={`${id}__until`}
        label="End"
        bind:value={() => until, setUntil}
        min={since}
        class="grow"
      />
    </Popover.Content>
  </Popover.Root>

  {#if since && until}
    <input {...sinceField.as('hidden', formatValue(since))} />
    <input {...untilField.as('hidden', formatValue(until))} />
  {/if}
</div>
