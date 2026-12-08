import {
  createEntryMapping,
  type EnumDefinition,
  genericMapping,
  graphqlRequestMapping,
  httpRequestMapping,
  httpResponseMapping,
  type KeyNormalizeOption,
  sqlQueryMapping,
} from '@debugr/elastic-common';
import { createContext } from 'svelte';
import type { EntryTypeDefinition, Mapping } from '#lib/common/config.ts';
import type { SingleFilter } from '#lib/common/search.ts';
import { getCurrentBackend } from '#lib/components/backend/index.ts';
import type { RemoteFormIssue } from '$app/server';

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

export function initFieldContext(field: string, issues: () => RemoteFormIssue[] | undefined): void {
  const entry = getEntryFilterContext();
  const context = entry.fields.get(field);

  if (!context) {
    throw new Error(`Unknown field '${field}' in '${entry.label}' entry`);
  }

  setFieldCtx(context.for(issues));
}

export class SearchContext {
  readonly entryTypes: Map<string, EntryFilterContext> = getEntryTypes();
}

export class EntryFilterContext {
  readonly label: string;
  readonly fields: Map<string, FieldDefinitionContext>;
  readonly groups: Map<string | null, FieldDefinitionContext[]>;

  constructor(
    readonly entryType: string,
    definition: EntryTypeDefinition,
  ) {
    this.label = definition.label;
    [this.fields, this.groups] = getFieldMappings(this, definition.mappings);
  }
}

export class FieldDefinitionContext {
  constructor(
    readonly field: string,
    readonly type: string,
    readonly label: string,
    readonly filterDefinitions: FilterDefinition<any>[],
    readonly enumDefinition?: EnumDefinition,
    readonly keys?: KeyNormalizeOption,
  ) {}

  for(issues: () => RemoteFormIssue[] | undefined): FieldContext {
    return new FieldContext(
      this.field,
      this.type,
      this.label,
      issues,
      this.enumDefinition,
      this.keys,
    );
  }
}

export class FieldContext {
  readonly issues?: RemoteFormIssue[];

  constructor(
    readonly field: string,
    readonly type: string,
    readonly label: string,
    issues: () => RemoteFormIssue[] | undefined,
    readonly enumDefinition?: EnumDefinition,
    readonly keys?: KeyNormalizeOption,
  ) {
    this.issues = $derived(issues());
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
): [
  fields: Map<string, FieldDefinitionContext>,
  groups: Map<string | null, FieldDefinitionContext[]>,
] {
  const { data = {}, context = {}, task: _, '@timestamp': __, ...meta } = mappings;
  const fields: Map<string, FieldDefinitionContext> = new Map();
  const groups: Map<string | null, FieldDefinitionContext[]> = new Map();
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
): FieldDefinitionContext[] {
  const group: FieldDefinitionContext[] = [];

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
        new FieldDefinitionContext(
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

export type FilterDefinition<Filter extends SingleFilter> = {
  label?: string;
  type: Filter['type'];
  defaults?: Filter extends { params: infer Params } ? Partial<Params> : never;
};

const filterDefinitions: Record<string, FilterDefinition<SingleFilter>[]> = {
  boolean: [{ type: 'boolean', defaults: { value: false } }],
  'float|double': [
    { type: 'float', defaults: { operator: 'eq' } },
    { type: 'float-range', label: 'between' },
  ],
  date: [
    { type: 'datetime', defaults: { operator: 'eq' } },
    { type: 'datetime-range', label: 'between' },
  ],
  flattened: [{ type: 'key-value', defaults: { operator: 'exists' } }],
  'flattened+enum': [{ type: 'key-value', defaults: { operator: 'exists' } }],
  'integer|short|long|byte': [
    { type: 'int', defaults: { operator: 'eq' } },
    { type: 'int-range', label: 'between' },
  ],
  'integer+enum|short+enum|long+enum|byte+enum': [
    { type: 'enum', defaults: { operator: 'eq', values: [] } },
    { type: 'int-range', label: 'between' },
  ],
  ip: [{ type: 'ip' }],
  keyword: [{ type: 'string', defaults: { operator: 'eq' } }],
  'keyword+enum': [{ type: 'enum', defaults: { operator: 'eq', values: [] } }],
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
