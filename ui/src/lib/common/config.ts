import type { ElasticMappingOptions } from '@debugr/elastic-common';
import { z } from 'zod';
import { LogLevel } from './types.ts';

const builtinLevels: Record<string, LogLevel> = {
  Internal: LogLevel.INTERNAL,
  All: LogLevel.ALL,
  Trace: LogLevel.TRACE,
  Debug: LogLevel.DEBUG,
  Info: LogLevel.INFO,
  Warning: LogLevel.WARNING,
  Error: LogLevel.ERROR,
  Fatal: LogLevel.FATAL,
};

const mappingEnumSchema = z.union([
  z.array(z.string()).transform((values) => values.map((value) => ({ value, label: value }))),
  z.array(z.object({ value: z.number(), label: z.string() })),
  z.array(z.object({ value: z.string(), label: z.string() })),
  z
    .record(z.string(), z.string())
    .transform((map) => Object.entries(map).map(([value, label]) => ({ value, label }))),
  z
    .record(z.string(), z.number())
    .transform((map) => Object.entries(map).map(([value, label]) => ({ value, label }))),
]);
export type MappingEnum = z.infer<typeof mappingEnumSchema>;

const mappingUiSchema = z.object({
  label: z.optional(z.string()),
  enum: z.optional(mappingEnumSchema),
});
export type MappingUi = z.infer<typeof mappingUiSchema>;

const mappingSchema = z
  .object({
    type: z.string().min(1),
    ui: z.optional(mappingUiSchema),
  })
  .catchall(z.any())
  .transform((v: any): ElasticMappingOptions => v);
export type Mapping = z.infer<typeof mappingSchema>;

const textRenderOptionsSchema = z.object({
  type: z.literal('text'),
  style: z.optional(z.enum(['plain', 'error', 'code', 'code-block'])).default('plain'),
  content: z.string(),
  lang: z.nullish(z.string()),
});
export type TextRenderOptions = z.infer<typeof textRenderOptionsSchema>;

const htmlRenderOptionsSchema = z.object({
  type: z.literal('html'),
  content: z.string(),
});
export type HtmlRenderOptions = z.infer<typeof htmlRenderOptionsSchema>;

const dataRenderOptionsSchema = z.object({
  type: z.literal('data'),
  title: z.optional(z.string()),
  expand: z.optional(z.boolean()),
  properties: z.union([z.array(z.string()), z.record(z.string(), z.string())]),
});
export type DataRenderOptions = z.infer<typeof dataRenderOptionsSchema>;

const errorRenderOptionsSchema = z.object({
  type: z.literal('error'),
  paths: z.object({
    message: z.optional(z.string()),
    stack: z.optional(z.string()),
    code: z.optional(z.string()),
  }),
});
export type ErrorRenderOptions = z.infer<typeof errorRenderOptionsSchema>;

const renderOptionsSchema = z.discriminatedUnion('type', [
  textRenderOptionsSchema,
  htmlRenderOptionsSchema,
  dataRenderOptionsSchema,
  errorRenderOptionsSchema,
]);
export type RenderOptions = z.infer<typeof renderOptionsSchema>;

const entryTypeSchema = z.object({
  label: z.string(),
  mappings: z.record(z.string(), mappingSchema).default({}),
  render: z.optional(z.array(renderOptionsSchema)),
});
export type EntryTypeDefinition = z.infer<typeof entryTypeSchema>;

const backendSchema = z.strictObject({
  name: z.nullish(z.string()),
  nodes: z.array(z.url({ protocol: /^https?$/ })).min(1),
  indexPattern: z.stringFormat('index-pattern', /^.*{entryType}.*$/),
  levels: z
    .record(z.string(), z.int())
    .default({})
    .transform(
      (levels) =>
        new Map(Object.entries({ ...builtinLevels, ...levels }).sort((a, b) => b[1] - a[1])),
    ),
  context: z.record(z.string(), mappingSchema).default({}),
  entryTypes: z.record(z.string(), entryTypeSchema).default({}),
});
export type BackendConfig = z.infer<typeof backendSchema> & { id: string; name: string };

export const configSchema = z.strictObject({
  backends: z
    .record(z.string(), backendSchema)
    .transform((backends) =>
      Object.fromEntries(
        Object.entries(backends).map(([id, backend]) => [
          id,
          { ...backend, id, name: backend.name ?? id },
        ]),
      ),
    ),
});
export type Config = z.infer<typeof configSchema>;
