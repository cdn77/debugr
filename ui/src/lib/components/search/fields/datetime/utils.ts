import { CalendarDateTime, DateFormatter, getLocalTimeZone } from '@internationalized/date';
import type { DateTimeRangeFilterParams } from '#lib/common/search.ts';
import { check, type FieldMapper, type MaybeWrapped, required } from '../field-mapper.ts';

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

export function parseDateTime(value: string): CalendarDateTime;
export function parseDateTime(value?: string): CalendarDateTime | undefined;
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

export function createRange(dt: number): DateTimeRangeFilterParams {
  const start = new Date();
  const end = new Date();
  end.setHours(end.getHours(), 15 * Math.ceil(end.getMinutes() / 15), 0, 0);
  start.setTime(end.getTime() - dt);
  return { since: start.toISOString(), until: end.toISOString() };
}

export type DateTimeApi<V extends string | undefined = string | undefined> = {
  required(): FieldMapper<CalendarDateTime, string, DateTimeApi<string>>;
  lt(
    value: MaybeWrapped<string>,
    message?: string,
  ): FieldMapper<CalendarDateTime, V, DateTimeApi<V>>;
  lte(
    value: MaybeWrapped<string>,
    message?: string,
  ): FieldMapper<CalendarDateTime, V, DateTimeApi<V>>;
  gt(
    value: MaybeWrapped<string>,
    message?: string,
  ): FieldMapper<CalendarDateTime, V, DateTimeApi<V>>;
  gte(
    value: MaybeWrapped<string>,
    message?: string,
  ): FieldMapper<CalendarDateTime, V, DateTimeApi<V>>;
};

export function datetime(): FieldMapper<CalendarDateTime, string | undefined, DateTimeApi> {
  return {
    parse(input: CalendarDateTime | null): string | undefined {
      return formatValue(input ?? undefined);
    },
    encode(value: string | undefined): CalendarDateTime | null {
      return parseDateTime(value) ?? null;
    },
    required(message?: string) {
      return required(this, message) as any;
    },
    lt(value: MaybeWrapped<string>, message: string = 'Value must be < {p}') {
      return check(this, value, (input, max) => Date.parse(input) < Date.parse(max), message);
    },
    lte(value: MaybeWrapped<string>, message: string = 'Value must be <= {p}') {
      return check(this, value, (input, max) => Date.parse(input) <= Date.parse(max), message);
    },
    gt(value: MaybeWrapped<string>, message: string = 'Value must be > {p}') {
      return check(this, value, (input, min) => Date.parse(input) > Date.parse(min), message);
    },
    gte(value: MaybeWrapped<string>, message: string = 'Value must be >= {p}') {
      return check(this, value, (input, min) => Date.parse(input) >= Date.parse(min), message);
    },
  };
}
