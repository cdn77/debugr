<script module lang="ts">
  import { CalendarDateTime } from '@internationalized/date';
  import type { ClassValue } from 'cn';
  import { flattenBox } from '#lib/utils.ts';
  import type { FieldMapper, MaybeWrapped } from '../field-mapper.ts';
  import { type CommonFieldProps, FieldState } from '../field-state.svelte.ts';
  import { datetime } from './utils.ts';

  export type DateTimeFieldProps = {
    id?: string;
    field: DateTimeFieldState;
    class?: ClassValue;
  };

  export class DateTimeFieldState<T extends string | undefined = string> extends FieldState<
    T,
    CalendarDateTime
  > {
    readonly props: CommonFieldProps;

    static required(initialValue?: MaybeWrapped<string>): DateTimeFieldState {
      return new DateTimeFieldState(datetime().required(), initialValue);
    }

    static optional(initialValue?: MaybeWrapped<string>): DateTimeFieldState<string | undefined> {
      return new DateTimeFieldState(datetime(), initialValue);
    }

    constructor(mapper: FieldMapper<CalendarDateTime, T>, initialValue?: MaybeWrapped<T>) {
      super(mapper, initialValue);
      this.props = flattenBox(this.commonProps);
    }

    get dateTime(): CalendarDateTime | undefined {
      return this.input ?? undefined;
    }

    set dateTime(value: CalendarDateTime | undefined) {
      this.input = value ?? null;
    }
  }
</script>

<script lang="ts">
  import { Calendar } from '#lib/components/ui/calendar/index.ts';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import * as Popover from '#lib/components/ui/popover/index.ts';
  import { cn } from '#lib/utils.ts';
  import TimeSelector from './time-selector.svelte';
  import { formatLabel } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: DateTimeFieldProps = $props();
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
        data-empty={!field.input}
        {...field.props}
      >
        {#snippet child({ props })}
          <InputGroup.Button size="sm" {...props}>
            {formatLabel('Select date and time...', field.dateTime)}
          </InputGroup.Button>
        {/snippet}
      </Popover.Trigger>
    </InputGroup.Addon>
    <Popover.Content class="grid w-auto grid-cols-[min-content_min-content] gap-0 py-3 pr-3 pl-0">
      <Calendar type="single" bind:value={field.dateTime} initialFocus class="py-0" />
      <TimeSelector id={`${id}__time`} label="Time" bind:value={field.dateTime} />
    </Popover.Content>
  </Popover.Root>
</div>
