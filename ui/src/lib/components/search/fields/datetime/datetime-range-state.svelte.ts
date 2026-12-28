import {
  type CalendarDate,
  type CalendarDateTime,
  Time,
  toCalendarDate,
  toCalendarDateTime,
} from '@internationalized/date';
import type { DateTimeRangeFilterParams } from '#lib/common/search.ts';
import { flattenBox } from '#lib/utils.ts';
import type { FieldMapper, MaybeWrapped } from '../field-mapper.ts';
import { type CommonFieldProps, FieldState } from '../field-state.svelte.ts';
import { formatValue, parseDateTime } from './utils.ts';

export type DateTimeRangeInput = {
  since?: CalendarDateTime;
  until?: CalendarDateTime;
};

export type DateRange = {
  start: CalendarDate | undefined;
  end: CalendarDate | undefined;
};

const mapper: FieldMapper<DateTimeRangeInput, DateTimeRangeFilterParams> = {
  parse(input: DateTimeRangeInput | null): DateTimeRangeFilterParams {
    if (input === null || (!input.since && !input.until)) {
      throw new Error('Please set a range');
    }

    if (!input.since) {
      throw new Error('Please set range start');
    }

    if (!input.until) {
      throw new Error('Please set range end');
    }

    if (input.since.compare(input.until) >= 0) {
      throw new Error('Range end must be greater than range start');
    }

    return {
      since: formatValue(input.since),
      until: formatValue(input.until),
    };
  },
  encode(value: DateTimeRangeFilterParams): DateTimeRangeInput {
    return {
      since: parseDateTime(value.since),
      until: parseDateTime(value.until),
    };
  },
};

export class DateTimeRangeState extends FieldState<DateTimeRangeFilterParams, DateTimeRangeInput> {
  readonly props: CommonFieldProps;

  constructor(initialValue: MaybeWrapped<Partial<DateTimeRangeFilterParams>>) {
    super(mapper, initialValue as any);
    this.props = flattenBox(this.commonProps);
  }

  get since(): CalendarDateTime | undefined {
    return this.input?.since;
  }

  set since(since: CalendarDateTime | undefined) {
    this.input = {
      since,
      until: this.input?.until,
    };
  }

  get until(): CalendarDateTime | undefined {
    return this.input?.until;
  }

  set until(until: CalendarDateTime | undefined) {
    this.input = {
      since: this.input?.since,
      until,
    };
  }

  get dateRange(): DateRange {
    return {
      start: this.input?.since && toCalendarDate(this.input.since),
      end: this.input?.until && toCalendarDate(this.input.until),
    };
  }

  set dateRange(range: DateRange | undefined) {
    const prev = this.input;

    this.input = {
      since: range?.start && toCalendarDateTime(range.start, prev?.since ?? new Time(12)),
      until: range?.end && toCalendarDateTime(range.end, prev?.until ?? new Time(12)),
    };
  }
}
