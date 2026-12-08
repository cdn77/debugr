# @debugr/mikroorm

[MikroORM][mikro-orm] collector for [Debugr][debugr].

This package provides `mikroOrmCollector()` — a plugin implementing MikroORM's `Logger` interface
that routes ORM logging into Debugr: every executed query is logged as a structured `sql.query`
entry (query text, parameters, duration, affected/matched row counts) and other ORM messages are
logged as generic entries.

## Installation

```bash
npm install @debugr/mikroorm @mikro-orm/core
```

`@mikro-orm/core` (^5 or ^6) is a peer dependency. You also need [`@debugr/core`][core] and at least
one handler package such as [`@debugr/console`][console] or [`@debugr/elastic`][elastic] to produce
output.

## Usage

Register the collector when creating the logger, then hand the plugin instance to MikroORM via its
`loggerFactory` option:

```ts
import { console } from '@debugr/console';
import { debugr } from '@debugr/core';
import { mikroOrmCollector } from '@debugr/mikroorm';
import { MikroORM } from '@mikro-orm/core';

const logger = debugr(mikroOrmCollector(), console.handler());

const orm = await MikroORM.init({
  loggerFactory: () => logger.getPlugin('mikroorm'),
  // ... your usual MikroORM options
});
```

All queries executed by the ORM are now logged, e.g. in the console output:

```
12:34:56.789 [ii] select `u`.* from `user` as `u` where `u`.`id` = ?
                  Parameters:
                   - 42
                  (time: 3.21 ms | 1 rows)
```

### Adjusting levels

Which Debugr level each MikroORM message and query is logged at is configurable:

```ts
import { LogLevel } from '@debugr/core';
import { mikroOrmCollector } from '@debugr/mikroorm';

mikroOrmCollector({
  namespaces: {
    'query-params': false, // disable a namespace entirely
    deprecated: LogLevel.ERROR, // log deprecation notices as errors
  },
  levels: {
    info: LogLevel.INFO, // level for queries without explicit level
  },
});
```

## API reference

### `mikroOrmCollector(options?)`

Creates a plugin initializer that registers a `MikroORMCollector`. Option maps are merged over the
defaults below.

### Plugin options

| Option       | Type                            | Description                                                                   |
| ------------ | ------------------------------- | ----------------------------------------------------------------------------- |
| `namespaces` | `Partial<MikroORMNamespaceMap>` | Debugr level (or `false` to disable) per MikroORM log namespace.              |
| `levels`     | `Partial<MikroORMLevelMap>`     | Debugr level per MikroORM query log level (`'info'`, `'warning'`, `'error'`). |

### Default level maps

| MikroORM namespace | Default level      |
| ------------------ | ------------------ |
| `discovery`        | `LogLevel.DEBUG`   |
| `info`             | `LogLevel.INFO`    |
| `query`            | `LogLevel.INFO`    |
| `query-params`     | `LogLevel.INFO`    |
| `schema`           | `LogLevel.INFO`    |
| `deprecated`       | `LogLevel.WARNING` |

| MikroORM query level | Default level      |
| -------------------- | ------------------ |
| `info`               | `LogLevel.DEBUG`   |
| `warning`            | `LogLevel.WARNING` |
| `error`              | `LogLevel.ERROR`   |

## License

[MIT][license]

[mikro-orm]: https://mikro-orm.io/
[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
