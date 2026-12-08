# @debugr/graphql-common

Shared definition of the `graphql.request` entry type for [Debugr][debugr].

This package registers the `graphql.request` entry type with [`@debugr/core`][core]'s `EntryTypes`
interface (via module augmentation) and provides the entry's data type plus a GraphQL minification
utility. It is a dependency of the packages that produce or format GraphQL entries —
[`@debugr/apollo`][apollo], [`@debugr/console`][console], and [`@debugr/elastic`][elastic] — so it
is usually installed transitively. Install it directly when you log GraphQL requests yourself or
need the types.

## Installation

```bash
npm install @debugr/graphql-common
```

## Usage

With this package installed, `logger.add('graphql.request', ...)` is fully typed:

```ts
import { debugr, LogLevel } from '@debugr/core';
import type { GraphqlRequestEntryData } from '@debugr/graphql-common';

logger.add('graphql.request', LogLevel.INFO, {
  type: 'query',
  operationName: 'GetUser',
  operations: ['getUser'],
  document: 'query GetUser($id: Int!) { getUser(id: $id) { id name } }',
  variables: { id: 42 },
});
```

The same type is used by the console text formatter and the Elasticsearch transformer when rendering
or indexing GraphQL entries.

## API reference

| Export                                    | Description                                                                                    |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GraphqlRequestEntryData`                 | Data of `graphql.request` entries, see below.                                                  |
| `GraphqlRequestLogEntry`                  | `LogEntry<'graphql.request'>`.                                                                 |
| `minifyGraphql(document: string): string` | Removes insignificant whitespace from a GraphQL document while keeping string literals intact. |

### `GraphqlRequestEntryData`

| Field           | Type                                      | Description                                              |
| --------------- | ----------------------------------------- | -------------------------------------------------------- |
| `type`          | `'query' \| 'mutation' \| 'subscription'` | Kind of the executed operation.                          |
| `operationName` | `string?`                                 | Name of the executed operation, if any.                  |
| `operations`    | `string[]`                                | Names of the top-level fields selected by the operation. |
| `document`      | `string`                                  | The (minified) GraphQL document.                         |
| `variables`     | `Record<string, any>?`                    | Operation variables.                                     |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[apollo]: https://github.com/cdn77/debugr/tree/main/plugins/apollo
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
