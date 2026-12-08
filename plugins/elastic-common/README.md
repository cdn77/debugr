# @debugr/elastic-common

Shared types and building blocks for [Debugr's][debugr] Elasticsearch integrations.

This package defines the typed mapping system used to describe Elasticsearch field mappings and
derive the TypeScript type of the documents that fit them, along with the standard mappings for
Debugr's built-in entry types. It is consumed by [`@debugr/elastic`][elastic] (which re-exports all
of it) and by the [Debugr UI][ui]; there is usually no need to install it explicitly.

## Installation

```bash
npm install @debugr/elastic-common @elastic/elasticsearch
```

`@elastic/elasticsearch` is a peer dependency (its `MappingProperty` types are the basis of the
mapping types here, and are augmented with the `ui` property — see below).

## Usage

Mappings are plain objects mapping field names to Elasticsearch field definitions:

```ts
import type { ElasticData, ElasticMapping } from '@debugr/elastic-common';

const contextMapping: ElasticMapping = {
  environment: { type: 'keyword', ui: { label: 'Environment' } },
  attempts: { type: 'integer' },
};

// TS type of documents conforming to the mapping:
type Context = ElasticData<typeof contextMapping>;
// => { environment?: string | string[]; attempts?: number | number[]; ... }
```

`ElasticData<Mapping>` resolves each field to the TypeScript type matching its Elasticsearch `type`
(e.g. `keyword` → `string`, `integer` → `number`, `boolean` → `boolean`, `ip` → `string`), including
nested `object` / `flattened` / `nested` properties.

The optional `ui` property on every mapping field is metadata for the [Debugr UI][ui] — a
human-readable `label`, an `enum` of allowed values with labels, and a `keys` normalization hint
(`'lower' | 'upper'`) for flattened fields. It is never sent to Elasticsearch; the elastic handler
strips it before creating indices. This package declares the `ui` property on
`@elastic/elasticsearch`'s mapping property types via module augmentation, so it type-checks
natively.

## API reference

### Mapping types

| Type                                     | Description                                                                                                       |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ElasticMappingOptions`                  | A single Elasticsearch mapping property (re-exported `estypes.MappingProperty`), optionally with a `ui` property. |
| `ElasticMapping`                         | `Record<string, ElasticMappingOptions>` — a mapping of field names to properties.                                 |
| `ElasticData<Mapping>`                   | TypeScript type of documents conforming to a mapping.                                                             |
| `ElasticTypes`                           | Map of Elasticsearch field types to their TypeScript counterparts.                                                |
| `MappingUiOptions`                       | `{ label?, enum?, keys? }` — UI metadata for a field.                                                             |
| `EnumDefinition`                         | Allowed shapes of `enum`: string/number records, option arrays or plain string arrays.                            |
| `NumericEnumOption` / `StringEnumOption` | `{ value, label }` pairs used in `EnumDefinition`.                                                                |
| `KeyNormalizeOption`                     | `'lower' \| 'upper'`.                                                                                             |

### Standard mappings

| Export                                                                   | Description                                                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `genericMapping` / `GenericMapping` / `GenericData`                      | Mapping for `generic` entries (`message`, `error`, free-form `data`).                                         |
| `errorMapping` / `ErrorMapping` / `ErrorData`                            | Mapping for a `{ message, code, stack }` object, used e.g. for the `error` property of the `generic` mapping. |
| `graphqlRequestMapping` / `GraphqlRequestMapping` / `GraphqlRequestData` | Mapping for `graphql.request` entries (`type`, `operationName`, `operations`, `document`).                    |
| `httpRequestMapping` / `HttpRequestMapping` / `HttpRequestData`          | Mapping for `http.request` entries (`method`, `uri`, `headers`, `ip`).                                        |
| `httpResponseMapping` / `HttpResponseMapping` / `HttpResponseData`       | Mapping for `http.response` entries (`status`, `headers`).                                                    |
| `sqlQueryMapping` / `SqlQueryMapping` / `SqlQueryData`                   | Mapping for `sql.query` entries (`query`, `affectedRows`, `rows`, `time`).                                    |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[ui]: https://github.com/cdn77/debugr/tree/main/ui
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
