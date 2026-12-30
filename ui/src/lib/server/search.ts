import type { estypes } from '@elastic/elasticsearch';
import type {
  DateTimeFilter,
  DateTimeRangeFilter,
  EntryFilter,
  EnumFilter,
  Filter as AnyFilter,
  FloatFilter,
  FloatRangeFilter,
  FulltextFilter,
  IntFilter,
  IntRangeFilter,
  IpFilter,
  KeyValueFilter,
  LogicExpression,
  LogicOperator,
  OrdinalOperator,
  RegexpFlag,
  SingleFilter,
  StringFilter,
  ExistsFilter,
  BooleanFilter,
} from '#lib/common/search.ts';

type QueryDSL = estypes.QueryDslQueryContainer;
type BoolQueryDSL = { bool: estypes.QueryDslBoolQuery };

export function entryFilterToQueryDSL(
  search: EntryFilter,
  ...filter: (SingleFilter | undefined | null | false | 0 | '')[]
): BoolQueryDSL {
  const expr = Query.logic(search);
  const filters = filter.filter((v) => !!v);

  if (filters.length) {
    expr.bool.filter = filters.map(filterToQueryDSL);
  }

  return expr;
}

export function filterToQueryDSL(filter: AnyFilter): QueryDSL {
  switch (filter.type) {
    case 'boolean':
      return Query.boolean(filter);
    case 'datetime':
      return Query.datetime(filter);
    case 'datetime-range':
      return Query.datetimeRange(filter);
    case 'enum':
      return Query.enum(filter);
    case 'exists':
      return Query.exists(filter);
    case 'float':
    case 'int':
      return Query.numeric(filter);
    case 'float-range':
    case 'int-range':
      return Query.numericRange(filter);
    case 'fulltext':
      return Query.fulltext(filter);
    case 'ip':
      return Query.ip(filter);
    case 'key-value':
      return Query.keyVal(filter);
    case 'logic':
      return Query.logic(filter.params);
    case 'string':
      return Query.string(filter);
  }
}

type QueryFactory = (...params: any) => QueryDSL;

export const Query = {
  boolean: ({ field, params }: BooleanFilter): QueryDSL => ({ term: { [field]: params.value } }),
  datetime: ({ field, params }: DateTimeFilter): QueryDSL =>
    params.operator === 'eq'
      ? { term: { [field]: Date.parse(params.value) } }
      : { range: { [field]: { [params.operator]: Date.parse(params.value) } } },
  datetimeRange: ({ field, params }: DateTimeRangeFilter): QueryDSL => ({
    range: {
      [field]: {
        gte: Date.parse(params.since),
        lte: Date.parse(params.until),
      },
    },
  }),
  exists: ({ field }: ExistsFilter): QueryDSL => ({ exists: { field } }),
  fulltext: ({ field, params }: FulltextFilter): QueryDSL => ({ match: { [field]: params.value } }),
  enum: ({ field, params }: EnumFilter): QueryDSL => {
    if (params.values.length > 1) {
      return { terms: { [field]: params.values } };
    }

    return params.operator === 'eq' || params.operator === undefined
      ? { term: { [field]: params.values[0] } }
      : { range: { [field]: { [params.operator]: params.values[0] } } };
  },
  ip: ({ field, params }: IpFilter): QueryDSL => ({ term: { [field]: params.value } }),
  keyVal: ({ field, params }: KeyValueFilter): QueryDSL => {
    if (params.operator === 'exists') {
      return { exists: { field: `${field}.${params.key}` } };
    }

    return Query.string({
      field: `${field}.${params.key}`,
      type: 'string',
      params: {
        operator: params.operator,
        value: params.value!, // this is validated in schema, but not visible at the type level
        flags: params.flags,
        caseInsensitive: params.caseInsensitive,
      },
    });
  },
  logic: <Params extends { operator: LogicOperator; filters: AnyFilter[] }>(
    params: Params,
  ): BoolQueryDSL => {
    const expression = params.filters.map(filterToQueryDSL);
    const bool: estypes.QueryDslBoolQuery = {};

    if (params.operator === 'and') {
      bool.must = expression;
    } else {
      bool.should = expression;
      bool.minimum_should_match = 1;
    }

    return { bool };
  },
  numeric: ({ field, params }: FloatFilter | IntFilter): QueryDSL =>
    params.operator === 'eq'
      ? { term: { [field]: params.value } }
      : { range: { [field]: { [params.operator]: params.value } } },
  numericRange: ({ field, params }: FloatRangeFilter | IntRangeFilter): QueryDSL => ({
    range: {
      [field]: {
        [params.gte ? 'gte' : 'gt']: params.min,
        [params.lte ? 'lte' : 'lt']: params.max,
      },
    },
  }),
  string: ({ field, params }: StringFilter): QueryDSL => {
    switch (params.operator) {
      case 'eq':
        return {
          term: { [field]: { value: params.value, case_insensitive: params.caseInsensitive } },
        };
      case 'prefix':
        return {
          prefix: { [field]: { value: params.value, case_insensitive: params.caseInsensitive } },
        };
      case 'regexp':
        return {
          regexp: {
            [field]: {
              value: params.value,
              flags: params.flags,
              case_insensitive: params.caseInsensitive,
            },
          },
        };
    }
  },
} satisfies Record<string, QueryFactory>;

type FilterFactory = (...params: any) => AnyFilter;

export const Filter = {
  boolean: (field: string, value: boolean) => ({ type: 'boolean', field, params: { value } }),
  float: {
    lt: (field: string, value: number) => ({
      type: 'float',
      field,
      params: { operator: 'lt', value },
    }),
    lte: (field: string, value: number) => ({
      type: 'float',
      field,
      params: { operator: 'lte', value },
    }),
    eq: (field: string, value: number) => ({
      type: 'float',
      field,
      params: { operator: 'eq', value },
    }),
    gte: (field: string, value: number) => ({
      type: 'float',
      field,
      params: { operator: 'gte', value },
    }),
    gt: (field: string, value: number) => ({
      type: 'float',
      field,
      params: { operator: 'gt', value },
    }),
    between: (field: string, min: number, gte: boolean, max: number, lte: boolean) => ({
      type: 'float-range',
      field,
      params: { min, gte, max, lte },
    }),
  },
  fulltext: (field: string, value: string) => ({
    type: 'fulltext',
    field,
    params: { value },
  }),
  datetime: {
    lt: (field: string, value: string) => ({
      type: 'datetime',
      field,
      params: { operator: 'lt', value },
    }),
    lte: (field: string, value: string) => ({
      type: 'datetime',
      field,
      params: { operator: 'lte', value },
    }),
    eq: (field: string, value: string) => ({
      type: 'datetime',
      field,
      params: { operator: 'eq', value },
    }),
    gte: (field: string, value: string) => ({
      type: 'datetime',
      field,
      params: { operator: 'gte', value },
    }),
    gt: (field: string, value: string) => ({
      type: 'datetime',
      field,
      params: { operator: 'gt', value },
    }),
    between: (field: string, since: string, until: string) => ({
      type: 'datetime-range',
      field,
      params: { since, until },
    }),
  },
  enum: (field: string, values: string[], operator: OrdinalOperator = 'eq') => ({
    type: 'enum',
    field,
    params: { operator, values },
  }),
  exists: (field: string) => ({
    type: 'exists',
    field,
  }),
  int: {
    lt: (field: string, value: number) => ({
      type: 'int',
      field,
      params: { operator: 'lt', value },
    }),
    lte: (field: string, value: number) => ({
      type: 'int',
      field,
      params: { operator: 'lte', value },
    }),
    eq: (field: string, value: number) => ({
      type: 'int',
      field,
      params: { operator: 'eq', value },
    }),
    gte: (field: string, value: number) => ({
      type: 'int',
      field,
      params: { operator: 'gte', value },
    }),
    gt: (field: string, value: number) => ({
      type: 'int',
      field,
      params: { operator: 'gt', value },
    }),
    between: (field: string, min: number, gte: boolean, max: number, lte: boolean) => ({
      type: 'int-range',
      field,
      params: { min, gte, max, lte },
    }),
  },
  ip: (field: string, value: string) => ({
    type: 'ip',
    field,
    params: { value },
  }),
  keyVal: {
    exists: (field: string, key: string) => ({
      type: 'key-value',
      field,
      params: { key, operator: 'exists', caseInsensitive: false },
    }),
    eq: (field: string, key: string, value: string, caseInsensitive: boolean = false) => ({
      type: 'key-value',
      field,
      params: { key, operator: 'eq', value, caseInsensitive },
    }),
    prefix: (field: string, key: string, value: string, caseInsensitive: boolean = false) => ({
      type: 'key-value',
      field,
      params: { key, operator: 'prefix', value, caseInsensitive },
    }),
    regexp: (
      field: string,
      key: string,
      value: string,
      flags: RegexpFlag[] = [],
      caseInsensitive: boolean = false,
    ) => ({
      type: 'key-value',
      field,
      params: {
        key,
        operator: 'regexp',
        value,
        flags: flags.length ? flags.join('|') : undefined,
        caseInsensitive,
      },
    }),
  },
  logic: {
    and: (...filters: SingleFilter[]): LogicExpression => ({
      type: 'logic',
      params: { operator: 'and', filters },
    }),
    or: (...filters: SingleFilter[]): LogicExpression => ({
      type: 'logic',
      params: { operator: 'or', filters },
    }),
  },
  string: {
    eq: (field: string, value: string, caseInsensitive: boolean = false) => ({
      type: 'string',
      field,
      params: { operator: 'eq', value, caseInsensitive },
    }),
    prefix: (field: string, value: string, caseInsensitive: boolean = false) => ({
      type: 'string',
      field,
      params: { operator: 'prefix', value, caseInsensitive },
    }),
    regexp: (
      field: string,
      value: string,
      flags: RegexpFlag[] = [],
      caseInsensitive: boolean = false,
    ) => ({
      type: 'string',
      field,
      params: {
        operator: 'regexp',
        value,
        flags: flags.length ? flags.join('|') : undefined,
        caseInsensitive,
      },
    }),
  },
} satisfies Record<string, Record<string, FilterFactory> | FilterFactory>;
