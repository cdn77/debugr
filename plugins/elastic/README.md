# @debugr/elastic

Elasticsearch handler for [Debugr][debugr].

This package provides `elastic.handler()` — a handler plugin that indexes structured log entries
into [Elasticsearch][elasticsearch]. Features:

- **One index per entry type**, named from a configurable pattern, e.g. `my-app.generic`,
  `my-app.http.request`.
- **Automatic index creation** with explicit mappings derived from the entry type and your context
  definition, using the `logsdb` index mode and `@timestamp` sorting. Existing indices are left
  untouched.
- **Per-task context** — a configurable set of fields attached to every entry logged within a task
  (e.g. request id, user id), inherited by subtasks and updatable mid-task.
- **Typed mapping definitions** for entry data, shared with the [Debugr UI][ui] via
  [`@debugr/elastic-common`][elastic-common] (whose entire API this package re-exports).

## Installation

```bash
npm install @debugr/elastic @elastic/elasticsearch
```

`@elastic/elasticsearch` is a peer dependency. You also need [`@debugr/core`][core]; add collector
packages such as [`@debugr/express`][express] or [`@debugr/mikroorm`][mikroorm] as needed.

## Usage

### Basic setup

```ts
import { debugr } from '@debugr/core';
import { elastic } from '@debugr/elastic';

const logger = debugr(
  elastic.handler({
    node: 'http://localhost:9200',
    auth: { username: 'elastic', password: 'secret' },
    index: 'my-app.{entryType}',
  }),
);
```

All [client options][elasticsearch-client] of `@elastic/elasticsearch` (`node`/`nodes`, `auth`,
`tls`, ...) are accepted. The `index` option is either a string containing the `{entryType}`
placeholder (required when a string) or a function `(entryType) => indexName`.

Every entry is indexed as a document of the shape:

```json
{
  "@timestamp": 1765500000000,
  "task": "0192f0aa-8f2c-7c6e-9f6e-3d4a5b6c7d8e",
  "subtask": [0, 1],
  "level": 30,
  "context": { "environment": "production" },
  "data": { "message": "Hello, world!" }
}
```

`task` and `subtask` identify the task the entry belongs to (if any); `data` holds the
entry-type-specific payload, transformed and mapped by a transformer plugin.

### Task context

Define a context mapping to attach structured context to task entries:

```ts
const logger = debugr(
  elastic.handler({
    node: 'http://localhost:9200',
    index: 'my-app.{entryType}',
    context: {
      mapping: {
        requestId: { type: 'keyword' },
        userId: { type: 'keyword' },
        environment: { type: 'keyword' },
      },
      defaults: {
        environment: process.env.NODE_ENV,
      },
    },
  }),
);
```

`context.defaults` are the starting values for every task. Values set inside a task are inherited by
its subtasks. Update the context mid-task with `updateContext()`:

```ts
logger.runTask(() => {
  logger.getPlugin('elastic').updateContext({ userId: 'abc-123' });
  logger.info('Processing order');
});
```

### Custom entry types

Built-in entry types (`generic`, `http.request`, `http.response`, `graphql.request`, `sql.query`)
have default transformers, so collectors work out of the box. Entry types without a transformer fall
back to the generic representation. Register a mapping (and optionally a transform function) for
your own entry types with `elastic.mapping()`:

```ts
const logger = debugr(
  elastic.handler({ node: 'http://localhost:9200', index: 'my-app.{entryType}' }),
  elastic.mapping(
    'auth',
    {
      userId: { type: 'keyword', ui: { label: 'User ID' } },
      source: { type: 'keyword' },
      success: { type: 'boolean' },
    },
    (data) => ({
      userId: data.userId,
      source: data.source,
      success: data.success,
    }),
  ),
);

logger.add('auth', LogLevel.INFO, { userId: 'abc', source: 'login', success: true });
```

Note that custom entry type names (like `'auth'` above) must be registered on `@debugr/core`'s
`EntryTypes` interface via module augmentation for `logger.add()` calls to pass type checking.

When the entry data already conforms to the mapping's data type, the `transform` function can be
omitted. See [`@debugr/elastic-common`][elastic-common] for the mapping type system, including the
`ui` options consumed by the [Debugr UI][ui].

## API reference

### `elastic.handler(options)`

Creates a plugin initializer for the Elasticsearch handler.

### `elastic.mapping(type, mapping, transform?)`

Creates a plugin initializer that registers an Elasticsearch transformer for the given entry type.
The `transform` argument is required if the entry data doesn't match the mapping data shape.

### Public API

| Method                                                   | Description                                  |
| -------------------------------------------------------- | -------------------------------------------- |
| `updateContext(data: ElasticData<ContextMapping>): void` | Merges data into the current task's context. |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[elasticsearch]: https://www.elastic.co/elasticsearch
[ui]: https://github.com/cdn77/debugr/tree/main/ui
[elastic-common]: https://github.com/cdn77/debugr/tree/main/plugins/elastic-common
[core]: https://github.com/cdn77/debugr/tree/main/core
[express]: https://github.com/cdn77/debugr/tree/main/plugins/express
[mikroorm]: https://github.com/cdn77/debugr/tree/main/plugins/mikroorm
[elasticsearch-client]:
  https://www.elastic.co/guide/en/elasticsearch/client/javascript-api/current/client-connecting.html
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
