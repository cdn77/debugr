import {
  createEntryMapping,
  genericMapping,
  graphqlRequestMapping,
  httpRequestMapping,
  httpResponseMapping,
  sqlQueryMapping,
  type EnumDefinition,
  type KeyNormalizeOption,
} from '@debugr/elastic-common';
import { createContext } from 'svelte';
import type { EntryTypeDefinition, Mapping } from '#lib/common/config.ts';
import type {
  BooleanFilterParams,
  DateTimeFilterParams,
  DateTimeRangeFilterParams,
  EnumFilterParams,
  FulltextFilterParams,
  IpFilterParams,
  KeyValueFilterParams,
  NumericFilterParams,
  NumericRangeFilterParams,
  SingleFilter,
  StringFilterParams,
} from '#lib/common/search.ts';
import { getCurrentBackend } from '#lib/components/backend/index.ts';
import type { MaybeWrapped } from './fields/index.ts';
import {
  BooleanFilterState,
  DateTimeFilterState,
  DateTimeRangeFilterState,
  EnumFilterState,
  FloatFilterState,
  FloatRangeFilterState,
  FulltextFilterState,
  IntFilterState,
  IntRangeFilterState,
  IpFilterState,
  KeyValueFilterState,
  type SingleFilterState,
  StringFilterState,
} from './filters/index.ts';

const [getSearchContext, setSearchContext] = createContext<SearchContext>();

export { getSearchContext };

export function initSearchContext(): SearchContext {
  const context = new SearchContext();
  setSearchContext(context);
  return context;
}

const [getEntryFilterContext, setEntryFilterContext] = createContext<EntryFilterContext>();

export { getEntryFilterContext };

export function initEntryFilterContext(entryType: string): EntryFilterContext {
  const search = getSearchContext();
  const context = search.entryTypes.get(entryType);

  if (!context) {
    throw new Error(`Unknown entry type: '${entryType}'`);
  }

  setEntryFilterContext(context);
  return context;
}

const [getFieldCtx, setFieldCtx, hasFieldCtx] = createContext<FieldContext>();

export function getFieldContext(need?: true): FieldContext;
export function getFieldContext(need: false): FieldContext | undefined;
export function getFieldContext(need: boolean = true): FieldContext | undefined {
  if (!need && !hasFieldCtx()) {
    return undefined;
  }

  return getFieldCtx();
}

export function initFieldContext(field: string): FieldContext {
  const entryContext = getEntryFilterContext();
  const fieldContext = entryContext.fields.get(field);

  if (!fieldContext) {
    throw new Error(`Unknown field '${field}' on entry type '${entryContext.entryType}'`);
  }

  setFieldCtx(fieldContext);
  return fieldContext;
}

export class SearchContext {
  readonly entryTypes: Map<string, EntryFilterContext> = getEntryTypes();
}

export class EntryFilterContext {
  readonly label: string;
  readonly fields: Map<string, FieldContext>;
  readonly groups: Map<string | null, FieldContext[]>;

  constructor(
    readonly entryType: string,
    definition: EntryTypeDefinition,
  ) {
    this.label = definition.label;
    [this.fields, this.groups] = getFieldMappings(this, definition.mappings);
  }
}

export class FieldContext {
  constructor(
    readonly field: string,
    readonly type: string,
    readonly label: string,
    readonly filterDefinitions: FilterDefinition[],
    readonly enumDefinition?: EnumDefinition,
    readonly keys?: KeyNormalizeOption,
  ) {}

  createFilter(type: string, params?: MaybeWrapped<any>): SingleFilterState {
    switch (type) {
      case 'boolean':
        return this.createBooleanFilter(params);
      case 'datetime':
        return this.createDateTimeFilter(params);
      case 'datetime-range':
        return this.createDateTimeRangeFilter(params);
      case 'enum':
        return this.createEnumFilter(params);
      case 'fulltext':
        return this.createFulltextFilter(params);
      case 'ip':
        return this.createIpFilter(params);
      case 'key-value':
        return this.createKeyValueFilter(params);
      case 'int':
        return this.createIntFilter(params);
      case 'float':
        return this.createFloatFilter(params);
      case 'int-range':
        return this.createIntRangeFilter(params);
      case 'float-range':
        return this.creatFloatRangeFilter(params);
      case 'string':
        return this.createStringFilter(params);
    }

    throw new Error(`never`);
  }

  private createBooleanFilter(
    params?: MaybeWrapped<Partial<BooleanFilterParams>>,
  ): BooleanFilterState {
    return new BooleanFilterState(this.field, params);
  }

  private createDateTimeFilter(
    params?: MaybeWrapped<Partial<DateTimeFilterParams>>,
  ): DateTimeFilterState {
    return new DateTimeFilterState(this.field, params);
  }

  private createDateTimeRangeFilter(
    params?: MaybeWrapped<Partial<DateTimeRangeFilterParams>>,
  ): DateTimeRangeFilterState {
    return new DateTimeRangeFilterState(this.field, params);
  }

  private createEnumFilter(params?: MaybeWrapped<Partial<EnumFilterParams>>): EnumFilterState {
    if (!this.enumDefinition) {
      throw new Error(
        `Cannot create enum filter for field '${this.field}', missing enum definition`,
      );
    }

    return new EnumFilterState(this.field, this.enumDefinition, params);
  }

  private createFulltextFilter(
    params?: MaybeWrapped<Partial<FulltextFilterParams>>,
  ): FulltextFilterState {
    return new FulltextFilterState(this.field, params);
  }

  private createIpFilter(params?: MaybeWrapped<Partial<IpFilterParams>>): IpFilterState {
    return new IpFilterState(this.field, params);
  }

  private createKeyValueFilter(
    params?: MaybeWrapped<Partial<KeyValueFilterParams>>,
  ): KeyValueFilterState {
    return new KeyValueFilterState(this.field, params, this.enumDefinition as any, this.keys);
  }

  private createIntFilter(params?: MaybeWrapped<Partial<NumericFilterParams>>): IntFilterState {
    return new IntFilterState(this.field, params);
  }

  private createFloatFilter(params?: MaybeWrapped<Partial<NumericFilterParams>>): FloatFilterState {
    return new FloatFilterState(this.field, params);
  }

  private createIntRangeFilter(
    params?: MaybeWrapped<Partial<NumericRangeFilterParams>>,
  ): IntRangeFilterState {
    return new IntRangeFilterState(this.field, params, this.enumDefinition as any);
  }

  private creatFloatRangeFilter(
    params?: MaybeWrapped<Partial<NumericRangeFilterParams>>,
  ): FloatRangeFilterState {
    return new FloatRangeFilterState(this.field, params, this.enumDefinition as any);
  }

  private createStringFilter(
    params?: MaybeWrapped<Partial<StringFilterParams>>,
  ): StringFilterState {
    return new StringFilterState(this.field, params);
  }
}

/****** Built-in entry types ******/
const builtinEntryTypes: Record<string, EntryTypeDefinition> = {
  generic: {
    label: 'Generic entry',
    mappings: genericMapping,
  },
  'graphql.request': {
    label: 'GraphQL request',
    mappings: graphqlRequestMapping,
  },
  'http.request': {
    label: 'HTTP request',
    mappings: httpRequestMapping,
  },
  'http.response': {
    label: 'HTTP response',
    mappings: httpResponseMapping,
  },
  'sql.query': {
    label: 'SQL query',
    mappings: sqlQueryMapping,
  },
};

function getEntryTypes(): Map<string, EntryFilterContext> {
  const backend = getCurrentBackend();
  const levels = [...backend.levels].map(([label, value]) => ({ value, label }));

  return new Map(
    [...Object.entries(backend.entryTypes), ...Object.entries(builtinEntryTypes)].map(
      ([entryType, { label, mappings }]) => {
        const definition: EntryTypeDefinition = {
          label,
          mappings: createEntryMapping(backend.context, mappings, levels),
        };

        return [entryType, new EntryFilterContext(entryType, definition)];
      },
    ),
  );
}

function getFieldMappings(
  entry: EntryFilterContext,
  mappings: Record<string, Mapping>,
): [fields: Map<string, FieldContext>, groups: Map<string | null, FieldContext[]>] {
  const { data = {}, context = {}, task: _, '@timestamp': __, ...meta } = mappings;
  const fields: Map<string, FieldContext> = new Map();
  const groups: Map<string | null, FieldContext[]> = new Map();
  const dataMappings = getGroupMappings(entry, (data as any)?.properties, 'data.');
  const metaMappings = getGroupMappings(entry, meta);
  const contextMappings = getGroupMappings(entry, (context as any)?.properties, 'context.');

  if (dataMappings.length) {
    groups.set(null, dataMappings);
  }

  if (metaMappings.length) {
    groups.set('Meta', metaMappings);
  }

  if (contextMappings.length) {
    groups.set('Context', contextMappings);
  }

  for (const field of [...dataMappings, ...metaMappings, ...contextMappings]) {
    fields.set(field.field, field);
  }

  return [fields, groups];
}

function getGroupMappings(
  entry: EntryFilterContext,
  mappings: Record<string, Mapping>,
  fieldPrefix: string = '',
  labelPrefix: string = '',
): FieldContext[] {
  const group: FieldContext[] = [];

  for (const [field, mapping] of Object.entries(mappings)) {
    const label = mapping.ui?.label ?? humanize(field);

    if (mapping.type === 'object') {
      group.push(
        ...getGroupMappings(
          entry,
          mapping.properties ?? {},
          `${fieldPrefix}${field}.`,
          `${labelPrefix}${label} `,
        ),
      );
    } else if (!mapping.type) {
      console.error('Invalid entry mapping, missing type', entry, field, mapping);
    } else {
      group.push(
        new FieldContext(
          `${fieldPrefix}${field}`,
          mapping.type,
          `${labelPrefix}${label}`,
          [...getFilterDefinitions(mapping.type, mapping.ui?.enum && 'enum')],
          mapping.ui?.enum,
          mapping.ui?.keys,
        ),
      );
    }
  }

  return group;
}

function humanize(field: string): string {
  return field
    .replace(/[-._ ](.)/g, (_, c) => c.toUpperCase())
    .replace(/[A-Z]/g, ' $&')
    .replace(/^./, (c) => c.toUpperCase());
}

export type FilterDefinition<Type extends SingleFilter['type'] = SingleFilter['type']> = {
  type: Type;
  label?: string;
};

const filterDefinitions: Record<string, FilterDefinition[]> = {
  boolean: [{ type: 'boolean' }],
  'float|double': [{ type: 'float' }, { type: 'float-range', label: 'between' }],
  date: [{ type: 'datetime' }, { type: 'datetime-range', label: 'between' }],
  flattened: [{ type: 'key-value' }],
  'flattened+enum': [{ type: 'key-value' }],
  'integer|short|long|byte': [{ type: 'int' }, { type: 'int-range', label: 'between' }],
  'integer+enum|short+enum|long+enum|byte+enum': [
    { type: 'enum' },
    { type: 'int-range', label: 'between' },
  ],
  ip: [{ type: 'ip' }],
  keyword: [{ type: 'string' }],
  'keyword+enum': [{ type: 'enum' }],
  text: [{ type: 'fulltext' }],
};

const map: Map<string, FilterDefinition<any>[]> = new Map(Object.entries(filterDefinitions));

export function* getFilterDefinitions(
  ...types: (string | undefined)[]
): Iterable<FilterDefinition<any>> {
  const validTypes = types.filter((t): t is string => typeof t === 'string' && t.length > 0);
  const pattern = new RegExp(`(^|\\|)${RegExp.escape(validTypes.join('+'))}(\\||$)`);

  for (const [types, defs] of map) {
    if (pattern.test(types)) {
      yield* defs;
    }
  }
}
