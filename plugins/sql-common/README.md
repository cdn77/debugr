# @debugr/sql-common

Shared definition of the `sql.query` entry type for [Debugr][debugr].

This package registers the `sql.query` entry type with [`@debugr/core`][core]'s `EntryTypes`
interface (via module augmentation) and provides the entry's data type. It is a dependency of the
packages that produce or format SQL entries — [`@debugr/mikroorm`][mikroorm],
[`@debugr/console`][console], and [`@debugr/elastic`][elastic] — so it is usually installed
transitively. Install it directly when you log SQL queries yourself.

## Installation

```bash
npm install @debugr/sql-common
```

## Usage

With this package installed, `logger.add('sql.query', ...)` is fully typed:

```ts
import { debugr, LogLevel } from '@debugr/core';

logger.add('sql.query', LogLevel.INFO, {
  query: 'select * from user where id = ?',
  parameters: [42],
  time: 3.21,
  rows: 1,
});
```

The same type is used by the console text formatter and the Elasticsearch transformer when rendering
or indexing SQL entries.

## API reference

| Export              | Description                             |
| ------------------- | --------------------------------------- |
| `SqlQueryEntryData` | Data of `sql.query` entries, see below. |
| `SqlQueryLogEntry`  | `LogEntry<'sql.query'>`.                |

### `SqlQueryEntryData`

| Field          | Type      | Description                       |
| -------------- | --------- | --------------------------------- |
| `query`        | `string`  | The SQL query text.               |
| `parameters`   | `any[]?`  | Bound parameters.                 |
| `time`         | `number?` | Query duration in milliseconds.   |
| `affectedRows` | `number?` | Number of affected rows (writes). |
| `rows`         | `number?` | Number of matched rows (reads).   |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[mikroorm]: https://github.com/cdn77/debugr/tree/main/plugins/mikroorm
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
