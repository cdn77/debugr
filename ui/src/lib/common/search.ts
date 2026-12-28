/****** Operators & common schemas ******/

export type KeyValOperator = 'exists' | 'eq' | 'prefix' | 'regexp';
export type LogicOperator = 'and' | 'or';
export type OrdinalOperator = 'lt' | 'lte' | 'eq' | 'gte' | 'gt';
export type StringOperator = 'prefix' | 'eq' | 'regexp';

const regexpFlags = [
  'ALL',
  'COMPLEMENT',
  'EMPTY',
  'INTERVAL',
  'INTERSECTION',
  'ANYSTRING',
  'NONE',
] as const;

export type RegexpFlag = (typeof regexpFlags)[number];

export type BaseFilterSchema = {
  field: string;
};

export type BooleanFilterParams = {
  value: boolean;
};

export type BooleanFilter = BaseFilterSchema & {
  type: 'boolean';
  params: BooleanFilterParams;
};

/****** DateTime ******/

export type DateTimeFilterParams = {
  operator: OrdinalOperator;
  value: string;
};

export type DateTimeFilter = BaseFilterSchema & {
  type: 'datetime';
  params: DateTimeFilterParams;
};

/****** DateTime Range ******/

export type DateTimeRangeFilterParams = {
  since: string;
  until: string;
};

export type DateTimeRangeFilter = BaseFilterSchema & {
  type: 'datetime-range';
  params: DateTimeRangeFilterParams;
};

/****** Enums ******/

export type EnumFilterParams = {
  operator: OrdinalOperator;
  values: (string | number)[];
};

export type EnumFilter = BaseFilterSchema & {
  type: 'enum';
  params: EnumFilterParams;
};

/****** Exists ******/

export type ExistsFilter = BaseFilterSchema & {
  type: 'exists';
};

/****** Float ******/

export type NumericFilterParams = {
  operator: OrdinalOperator;
  value: number;
};

export type FloatFilter = BaseFilterSchema & {
  type: 'float';
  params: NumericFilterParams;
};

/****** Float Range ******/

export type NumericRangeFilterParams = {
  min: number;
  gte: boolean;
  max: number;
  lte: boolean;
};

export type FloatRangeFilter = BaseFilterSchema & {
  type: 'float-range';
  params: NumericRangeFilterParams;
};

/****** Fulltext ******/

export type FulltextFilterParams = {
  value: string;
};

export type FulltextFilter = BaseFilterSchema & {
  type: 'fulltext';
  params: FulltextFilterParams;
};

/****** Int ******/

export type IntFilter = BaseFilterSchema & {
  type: 'int';
  params: NumericFilterParams;
};

/****** Int Range ******/

export type IntRangeFilter = BaseFilterSchema & {
  type: 'int-range';
  params: NumericRangeFilterParams;
};

/****** Ip ******/

export type IpFilterParams = {
  value: string;
};

export type IpFilter = BaseFilterSchema & {
  type: 'ip';
  params: IpFilterParams;
};

/****** Key-Value Pairs ******/

export type KeyValueFilterParams = {
  key: string;
  operator: KeyValOperator;
  value?: string;
  flags?: string;
  caseInsensitive: boolean;
};

export type KeyValueFilter = BaseFilterSchema & {
  type: 'key-value';
  params: KeyValueFilterParams;
};

/****** String ******/

export type StringFilterParams = {
  operator: StringOperator;
  value: string;
  flags?: string;
  caseInsensitive: boolean;
};

export type StringFilter = BaseFilterSchema & {
  type: 'string';
  params: StringFilterParams;
};

/***** Expressions ******/

export type SingleFilter =
  | BooleanFilter
  | DateTimeFilter
  | DateTimeRangeFilter
  | EnumFilter
  | ExistsFilter
  | FloatFilter
  | FloatRangeFilter
  | FulltextFilter
  | IntFilter
  | IntRangeFilter
  | IpFilter
  | KeyValueFilter
  | StringFilter;

export type LogicExpressionParams = {
  operator: LogicOperator;
  filters: SingleFilter[];
};

export type LogicExpression = {
  type: 'logic';
  params: LogicExpressionParams;
};

export type Filter = SingleFilter | LogicExpression;

export type EntryFilter = {
  entryType: string;
  operator: LogicOperator;
  filters: Filter[];
};

export type SearchFilter = {
  entries: EntryFilter[];
  operator: LogicOperator;
  timeRange: DateTimeRangeFilterParams;
};
