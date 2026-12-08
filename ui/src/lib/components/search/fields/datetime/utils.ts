import { CalendarDateTime, DateFormatter, getLocalTimeZone } from '@internationalized/date';

const df = new DateFormatter('en-US', {
  dateStyle: 'medium',
});

const tf = new DateFormatter('en-US', {
  timeStyle: 'short',
  hourCycle: 'h23',
});

export function formatLabel(fallback: string, value?: CalendarDateTime): string {
  if (!value) {
    return fallback;
  }

  const d = value.toDate(getLocalTimeZone());
  return `${df.format(d)}, ${tf.format(d)}`;
}

export function parseDateTime(value?: string): CalendarDateTime | undefined {
  if (!value?.length) {
    return undefined;
  }

  const d = new Date(value);
  return new CalendarDateTime(
    d.getFullYear(),
    d.getMonth() + 1,
    d.getDate(),
    d.getHours(),
    d.getMinutes(),
  );
}

export function formatValue(value: CalendarDateTime): string;
export function formatValue(value?: CalendarDateTime): string | undefined;
export function formatValue(value?: CalendarDateTime): string | undefined {
  return value?.toDate(getLocalTimeZone()).toJSON();
}
