import { z } from 'zod';

/****** Operators & common schemas ******/

export const dateTimeSchema = z.iso.datetime();

export const keyValOperatorSchema = z.enum(['exists', 'eq', 'prefix', 'regexp']).default('exists');
export type KeyValOperator = z.infer<typeof keyValOperatorSchema>;

export const logicOperatorSchema = z.enum(['and', 'or']).default('and');
export type LogicOperator = z.infer<typeof logicOperatorSchema>;

export const ordinalOperatorSchema = z.enum(['lt', 'lte', 'eq', 'gte', 'gt']).default('eq');
export type OrdinalOperator = z.infer<typeof ordinalOperatorSchema>;

export const stringOperatorSchema = z.enum(['prefix', 'eq', 'regexp']).default('eq');
export type StringOperator = z.infer<typeof stringOperatorSchema>;

const regexpFlags = [
  'ALL',
  'COMPLEMENT',
  'EMPTY',
  'INTERVAL',
  'INTERSECTION',
  'ANYSTRING',
  'NONE',
] as const;

export const regexpFlagSchema = z.enum(regexpFlags);
export type RegexpFlag = z.infer<typeof regexpFlagSchema>;

const flagPattern = regexpFlags.join('|');
export const regexpFlagListSchema = z.stringFormat(
  'regexp-flag-list',
  new RegExp(`^(?:${flagPattern})(?:|(?:${flagPattern}))*$`),
);
export type RegexpFlagList = z.infer<typeof regexpFlagListSchema>;

export const baseFilterSchema = z.object({
  field: z.string().min(1),
});
export type BaseFilterSchema = z.infer<typeof baseFilterSchema>;

/****** Boolean ******/

export const booleanFilterParamsSchema = z.object({
  value: z.optional(z.boolean()).default(false),
});
export type BooleanFilterParams = z.infer<typeof booleanFilterParamsSchema>;

export const booleanFilterSchema = baseFilterSchema.extend({
  type: z.literal('boolean'),
  params: booleanFilterParamsSchema,
});
export type BooleanFilter = z.infer<typeof booleanFilterSchema>;

/****** DateTime ******/

export const dateTimeFilterParamsSchema = z.object({
  operator: ordinalOperatorSchema,
  value: dateTimeSchema,
});
export type DateTimeFilterParams = z.infer<typeof dateTimeFilterParamsSchema>;

export const dateTimeFilterSchema = baseFilterSchema.extend({
  type: z.literal('datetime'),
  params: dateTimeFilterParamsSchema,
});
export type DateTimeFilter = z.infer<typeof dateTimeFilterSchema>;

/****** DateTime Range ******/

export const dateTimeRageFilterParamsSchema = z
  .object({
    since: dateTimeSchema,
    until: dateTimeSchema,
  })
  .refine(({ since, until }) => Date.parse(since) < Date.parse(until), {
    error: 'Range start must be lower than range end',
    path: ['until'],
  });
export type DateTimeRangeFilterParams = z.infer<typeof dateTimeRageFilterParamsSchema>;

export const dateTimeRangeFilterSchema = baseFilterSchema.extend({
  type: z.literal('datetime-range'),
  params: dateTimeRageFilterParamsSchema,
});
export type DateTimeRangeFilter = z.infer<typeof dateTimeRangeFilterSchema>;

/****** Enums ******/

export const enumFilterParamsSchema = z.object({
  operator: ordinalOperatorSchema.optional(),
  values: z.array(z.union([z.number(), z.string()])).min(1),
});
export type EnumFilterParams = z.infer<typeof enumFilterParamsSchema>;

export const enumFilterSchema = baseFilterSchema.extend({
  type: z.literal('enum'),
  params: enumFilterParamsSchema,
});
export type EnumFilter = z.infer<typeof enumFilterSchema>;

/****** Exists ******/

export const existsFilterSchema = baseFilterSchema.extend({
  type: z.literal('exists'),
  // no params - this filter only checks if a field is set
});
export type ExistsFilter = z.infer<typeof existsFilterSchema>;

/****** Float ******/

export const floatFilterParamsSchema = z.object({
  operator: ordinalOperatorSchema,
  value: z.number(),
});
export type FloatFilterParams = z.infer<typeof floatFilterParamsSchema>;

export const floatFilterSchema = baseFilterSchema.extend({
  type: z.literal('float'),
  params: floatFilterParamsSchema,
});
export type FloatFilter = z.infer<typeof floatFilterSchema>;

/****** Float Range ******/

export const floatRageFilterParamsSchema = z
  .object({
    min: z.number(),
    gte: z.optional(z.boolean()).default(false),
    max: z.number(),
    lte: z.optional(z.boolean()).default(false),
  })
  .refine(({ min, max }) => min < max, {
    error: 'Range start must be lower than range end',
    path: ['max'],
  });
export type FloatRangeFilterParams = z.infer<typeof floatRageFilterParamsSchema>;

export const floatRangeFilterSchema = baseFilterSchema.extend({
  type: z.literal('float-range'),
  params: floatRageFilterParamsSchema,
});
export type FloatRangeFilter = z.infer<typeof floatRangeFilterSchema>;

/****** Fulltext ******/

export const fulltextFilterParamsSchema = z.object({
  value: z.string().min(1),
});
export type FulltextFilterParams = z.infer<typeof fulltextFilterParamsSchema>;

export const fulltextFilterSchema = baseFilterSchema.extend({
  type: z.literal('fulltext'),
  params: fulltextFilterParamsSchema,
});
export type FulltextFilter = z.infer<typeof fulltextFilterSchema>;

/****** Int ******/

export const intFilterParamsSchema = z.object({
  operator: ordinalOperatorSchema,
  value: z.int(),
});
export type IntFilterParams = z.infer<typeof intFilterParamsSchema>;

export const intFilterSchema = baseFilterSchema.extend({
  type: z.literal('int'),
  params: intFilterParamsSchema,
});
export type IntFilter = z.infer<typeof intFilterSchema>;

/****** Int Range ******/

export const intRageFilterParamsSchema = z
  .object({
    min: z.int(),
    gte: z.optional(z.boolean()).default(false),
    max: z.int(),
    lte: z.optional(z.boolean()).default(false),
  })
  .refine(({ min, max }) => min < max, {
    error: 'Range start must be lower than range end',
    path: ['max'],
  });
export type IntRangeFilterParams = z.infer<typeof intRageFilterParamsSchema>;

export const intRangeFilterSchema = baseFilterSchema.extend({
  type: z.literal('int-range'),
  params: intRageFilterParamsSchema,
});
export type IntRangeFilter = z.infer<typeof intRangeFilterSchema>;

/****** Ip ******/

export const ipFilterParamsSchema = z.object({
  value: z.union([z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()]),
});
export type IpFilterParams = z.infer<typeof ipFilterParamsSchema>;

export const ipFilterSchema = baseFilterSchema.extend({
  type: z.literal('ip'),
  params: ipFilterParamsSchema,
});
export type IpFilter = z.infer<typeof ipFilterSchema>;

/****** Key-Value Pairs ******/

export const keyValueFilterParamsSchema = z
  .object({
    key: z.string().min(1),
    operator: keyValOperatorSchema,
    value: z.optional(z.string()),
    flags: regexpFlagListSchema.optional(),
    caseInsensitive: z.optional(z.boolean()).default(false),
  })
  .refine((params) => params.operator === 'exists' || !!params.value?.length, {
    error: `Value must be specified when operator is not 'exists'`,
    path: ['value'],
  });
export type KeyValueFilterParams = z.infer<typeof keyValueFilterParamsSchema>;

export const keyValueFilterSchema = baseFilterSchema.extend({
  type: z.literal('key-value'),
  params: keyValueFilterParamsSchema,
});
export type KeyValueFilter = z.infer<typeof keyValueFilterSchema>;

/****** String ******/

export const stringFilterParamsSchema = z.object({
  operator: stringOperatorSchema,
  value: z.string().min(1),
  flags: regexpFlagListSchema.optional(),
  caseInsensitive: z.optional(z.boolean()).default(false),
});
export type StringFilterParams = z.infer<typeof stringFilterParamsSchema>;

export const stringFilterSchema = baseFilterSchema.extend({
  type: z.literal('string'),
  params: stringFilterParamsSchema,
});
export type StringFilter = z.infer<typeof stringFilterSchema>;

/***** Expressions ******/

export const singleFilterSchema = z.discriminatedUnion('type', [
  booleanFilterSchema,
  dateTimeFilterSchema,
  dateTimeRangeFilterSchema,
  enumFilterSchema,
  existsFilterSchema,
  floatFilterSchema,
  floatRangeFilterSchema,
  fulltextFilterSchema,
  intFilterSchema,
  intRangeFilterSchema,
  ipFilterSchema,
  keyValueFilterSchema,
  stringFilterSchema,
]);
export type SingleFilter = z.infer<typeof singleFilterSchema>;

export const logicExpressionParamsSchema = z.object({
  operator: logicOperatorSchema,
  filters: z.array(singleFilterSchema).min(1),
});
export type LogicExpressionParams = z.infer<typeof logicExpressionParamsSchema>;

// intentionally not extending baseFilterSchema
export const logicExpressionSchema = z.object({
  type: z.literal('logic'),
  params: logicExpressionParamsSchema,
});
export type LogicExpression = z.infer<typeof logicExpressionSchema>;

export const filterSchema = z.union([logicExpressionSchema, singleFilterSchema]);
export type Filter = z.infer<typeof filterSchema>;

export const entryFilterSchema = z.object({
  entryType: z.string().min(1),
  operator: logicOperatorSchema,
  filters: z
    .array(filterSchema, { error: 'Add one or more search criteria' })
    .min(1, { error: 'Add one or more search criteria' }),
});
export type EntryFilter = z.infer<typeof entryFilterSchema>;

export const searchFilterSchema = z.object({
  entries: z
    .array(entryFilterSchema, { error: 'Add one or more search criteria' })
    .min(1, { error: 'Add one or more search criteria' }),
  operator: logicOperatorSchema,
  timeRange: dateTimeRageFilterParamsSchema,
});
export type SearchFilter = z.infer<typeof searchFilterSchema>;
