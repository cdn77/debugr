<script module lang="ts">
  import { CalendarDateTime, Time } from '@internationalized/date';
  import type { ClassValue } from 'cn';

  export type TimeSelectorProps = {
    id?: string;
    label?: string;
    value?: CalendarDateTime;
    min?: CalendarDateTime;
    max?: CalendarDateTime;
    class?: ClassValue;
  };

  const options: Time[] = [...new Array(24).keys()].flatMap((hour) =>
    [0, 15, 30, 45].map((minute) => new Time(hour, minute)),
  );

  function format(value: Time): string {
    const h = value.hour.toString();
    const m = value.minute.toString();
    return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
  }

  function isDisabled(
    value?: CalendarDateTime,
    min?: CalendarDateTime,
    max?: CalendarDateTime,
  ): boolean {
    return !!value && ((!!min && value.compare(min) <= 0) || (!!max && value.compare(max) >= 0));
  }
</script>

<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  let { id, label, value = $bindable(), min, max, class: className }: TimeSelectorProps = $props();
  let container: HTMLDivElement | undefined = $state();

  $effect(() => {
    container?.querySelector('[data-checked=true]')?.scrollIntoView({
      behavior: 'instant',
      block: 'center',
    });
  });

  function set(time: Time): void {
    if (value) {
      value = value.set(time);
    } else {
      const now = new Date();
      value = new CalendarDateTime(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate(),
        time.hour,
        time.minute,
      );
    }
  }
</script>

<div class="flex flex-col items-stretch gap-1 pt-4">
  <strong class="pt-px text-center text-xs">{label}</strong>
  <div
    {id}
    bind:this={container}
    role="radiogroup"
    class={cn(
      'relative w-13 grow scroll-fade-y scrollbar-thin overflow-y-auto tabular-nums',
      className,
    )}
  >
    <div class="absolute top-0 left-0 flex min-h-full w-full flex-col items-stretch py-2">
      {#each options as time (time)}
        <Button
          type="button"
          role="radio"
          size="sm"
          variant="ghost"
          class="data-checked:bg-primary! data-checked:text-primary-foreground!"
          data-checked={value?.hour === time.hour && value?.minute === time.minute}
          onclick={() => set(time)}
          disabled={isDisabled(value?.set(time), min, max)}
        >
          {format(time)}
        </Button>
      {/each}
    </div>
  </div>
</div>
