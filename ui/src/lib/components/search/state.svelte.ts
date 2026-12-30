import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import type { EntryFilter, Filter, SearchFilter, SingleFilter } from '#lib/common/search.ts';
import { track } from '#lib/utils.ts';
import type { EntryFilterContext, SearchContext } from './context.svelte.ts';
import { type FieldError, type MaybeWrapped, unwrap, createDatetimeRange } from './fields/index.ts';
import { DateTimeRangeFilterState, type SingleFilterState, validateAll } from './filters/index.ts';
import { LogicOperatorFieldState } from './operators/index.ts';

export class SearchState {
  readonly entries: SvelteMap<string, EntryFilterState>;
  readonly operator: LogicOperatorFieldState;
  readonly timeRange: DateTimeRangeFilterState;

  private touched: boolean;

  constructor(
    private readonly context: SearchContext,
    init?: MaybeWrapped<SearchFilter>,
  ) {
    const state = $derived(unwrap(init));
    this.touched = $derived(track(false, state));

    this.entries = $derived(
      new SvelteMap(
        state?.entries.map((entry) => [entry.entryType, this.create(entry.entryType, entry)]),
      ),
    );

    this.operator = new LogicOperatorFieldState(() => state?.operator ?? 'and');
    this.timeRange = new DateTimeRangeFilterState(
      '#search',
      () => state?.timeRange ?? createDatetimeRange(604_800_000),
    );
  }

  get filter(): SearchFilter {
    return {
      entries: [...this.entries.values()].map((entry) => entry.filter),
      operator: this.operator.value,
      timeRange: this.timeRange.filter.params,
    };
  }

  get errors(): FieldError[] {
    return this.touched && !this.entries.size
      ? [{ message: 'Please add some search criteria' }]
      : [];
  }

  validate(): boolean {
    this.touched = true;

    return (
      validateAll(...this.entries.values(), this.operator, this.timeRange) && this.entries.size > 0
    );
  }

  get(entryType: string): EntryFilterState {
    const existing = this.entries.get(entryType);

    if (existing) {
      return existing;
    }

    const state = this.create(entryType);
    this.entries.set(entryType, state);
    return state;
  }

  private create(entryType: string, init?: MaybeWrapped<EntryFilter>): EntryFilterState {
    const context = this.context.entryTypes.get(entryType);

    if (!context) {
      throw new Error(`Unknown entry type '${entryType}'`);
    }

    return new EntryFilterState(entryType, context, init);
  }
}

export class EntryFilterState {
  readonly operator: LogicOperatorFieldState;
  readonly filters: SvelteSet<SingleFilterState>;

  constructor(
    readonly entryType: string,
    readonly context: EntryFilterContext,
    init?: MaybeWrapped<EntryFilter>,
  ) {
    const state = $derived(unwrap(init));
    this.operator = new LogicOperatorFieldState(() => state?.operator ?? 'and');
    this.filters = $derived(
      new SvelteSet(
        state?.filters.map((f) => this.create((f as any).field, f.type, (f as any).params)),
      ),
    );
  }

  get filter(): EntryFilter {
    return {
      entryType: this.entryType,
      operator: this.operator.value,
      filters: [...this.filters].map((state) => state.filter),
    };
  }

  validate(): boolean {
    return validateAll(this.operator, ...this.filters);
  }

  add(field: string, type: SingleFilter['type']): void {
    this.filters.add(this.create(field, type));
  }

  private create(
    field: string,
    type: Filter['type'],
    params?: MaybeWrapped<any>,
  ): SingleFilterState {
    if (type === 'exists' || type === 'logic') {
      throw new Error(`Unsupported filter type '${type}'`);
    }

    const context = this.context.fields.get(field);

    if (!context) {
      throw new Error(`Unknown field ${this.entryType}.${field}`);
    }

    return context.createFilter(type, params);
  }
}
