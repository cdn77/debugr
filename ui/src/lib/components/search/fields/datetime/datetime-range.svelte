<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { DateTimeRangeFilterParams } from '#lib/common/search.ts';
  import { DateTimeRangeState } from './datetime-range-state.svelte.ts';
  import { createRange } from './utils.ts';

  export type DateTimeRangeFieldProps = {
    id?: string;
    params: DateTimeRangeState;
    class?: ClassValue;
  };

  const presets: Record<string, () => DateTimeRangeFilterParams> = {
    'Last hour': () => createRange(3600_000),
    'Last 24h': () => createRange(86_400_000),
    'Last week': () => createRange(604_800_000),
  };
</script>

<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Popover from '#lib/components/ui/popover/index.ts';
  import { RangeCalendar } from '#lib/components/ui/range-calendar/index.ts';
  import { cn } from '#lib/utils.ts';
  import TimeSelector from './time-selector.svelte';
  import { formatLabel } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, params, class: className }: DateTimeRangeFieldProps = $props();
</script>

<div
  class={cn(
    'flex h-full items-center first:-ml-1 first:[&_[data-slot=input-group-control]]:rounded-l',
    className,
  )}
>
  <Popover.Root onOpenChange={(open) => open || params.validate()}>
    <InputGroup.Addon>
      <Popover.Trigger
        id={`${id}__date`}
        class={cn(
          'justify-start rounded-none border-0 bg-transparent px-1.5 text-start font-normal tabular-nums shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
        )}
        data-slot="input-group-control"
        {...params.props}
      >
        {#snippet child({ props })}
          <InputGroup.Button size="sm" {...props}>
            <span
              class="w-32 text-center data-[empty=true]:text-muted-foreground"
              data-empty={!params.since}
            >
              {formatLabel('Select start', params.since)}
            </span>
            <span class="px-1">&mdash;</span>
            <span
              class="w-32 text-center data-[empty=true]:text-muted-foreground"
              data-empty={!params.until}
            >
              {formatLabel('Select end', params.until)}
            </span>
          </InputGroup.Button>
        {/snippet}
      </Popover.Trigger>
    </InputGroup.Addon>
    <Popover.Content
      class="grid w-auto grid-cols-[min-content_min-content_min-content] gap-0 p-0 pt-3 pr-3"
    >
      <RangeCalendar bind:value={params.dateRange} class="py-0" />
      <TimeSelector
        id={`${id}__since`}
        label="Start"
        bind:value={params.since}
        max={params.until}
        class="grow"
      />
      <TimeSelector
        id={`${id}__until`}
        label="End"
        bind:value={params.until}
        min={params.since}
        class="grow"
      />
      <div class="col-span-full flex items-center justify-evenly py-2">
        {#each Object.entries(presets) as [label, fn] (label)}
          <Button variant="ghost" onclick={() => (params.value = fn())}>
            {label}
          </Button>
        {/each}
      </div>
    </Popover.Content>
  </Popover.Root>
</div>
