# @debugr/core

The heart of [Debugr][debugr] — an advanced application logger for Node.js.

This package provides the `Logger` class, log levels, structured log entry types, task tracking and
the plugin system. On its own it produces no output: combine it with at least one handler package
such as [`@debugr/console`][console], [`@debugr/elastic`][elastic] or [`@debugr/slack`][slack], and
optionally with collector packages such as [`@debugr/express`][express] or
[`@debugr/apollo`][apollo].

## Installation

```bash
npm install @debugr/core
```

Requires Node.js >= 24.

## Usage

### Creating a logger

Use the `debugr()` factory to create a `Logger` with all plugins registered:

```ts
import { consoleHandler } from '@debugr/console';
import { debugr } from '@debugr/core';

const logger = debugr(
  consoleHandler(), // a plugin initializer function
);
```

Arguments can be plugin instances, plugin initializer functions (called with the logger and plugin
manager), or promises resolving to either — which makes asynchronously initialized plugins easy to
plug in. If any argument is asynchronous, `debugr()` returns a `Promise<Logger>`; otherwise it
returns the `Logger` synchronously.

The plugin list is inferred by TypeScript, so `logger.getPlugin(...)` returns the concrete type of
the plugin registered under that ID — e.g. for a logger created with `expressCollector()`,
`logger.getPlugin('express')` is typed as `ExpressCollector`.

Any form of plugin argument can also be (or eventually resolve to) a falsy value (`undefined`,
`null`, `false`, `0`, or the empty string), allowing plugins to be registered conditionally (e.g.
based on environment); the inferred plugin list will still include the plugin, but
`logger.getPlugin()` will throw at runtime if the plugin was not registered. To check if a plugin is
available at runtime prior to calling `logger.getPlugin()`, you may use `logger.hasPlugin()`;
alternatively, the `logger.getPlugin()` method accepts an optional second boolean argument `need`,
which you may set to `false` to make the method return `undefined` instead of throwing when the
requested plugin isn't available.

### Logging messages

```ts
logger.trace('detailed tracing information');
logger.debug('debugging details');
logger.info('informational message');
logger.warning('something odd happened');
logger.error('something failed');
logger.fatal('the app is going down');
```

Each method accepts either a message, structured data, or an `Error`, and can be combined:

```ts
logger.info({ requestId: 42, userId: 'abc' }); // data only
logger.info('Order processed', { orderId: 42 }); // message + data
logger.error('Failed to send email', err, { orderId: 42 }); // message + error + data
logger.error(err); // error only
```

`logger.log(level, ...)` accepts any numeric level with the same argument variants.

### Logging structured entries

Besides generic messages, Debugr works with typed structured entries. Use
`logger.add(type, level, data)` to submit one:

```ts
logger.add('http.request', LogLevel.INFO, {
  method: 'GET',
  uri: '/users/42',
  headers: { accept: 'application/json' },
  ip: '203.0.113.7',
});
```

The available entry types are defined by the packages you install — the built-in `generic` type is
always available, and shared-type packages such as [`@debugr/http-common`][http-common],
[`@debugr/graphql-common`][graphql-common] and [`@debugr/sql-common`][sql-common] register more via
module augmentation of the `EntryTypes` interface. Collector plugins call `logger.add()` for you, so
in most applications you only use the generic message methods directly.

### Tasks

A task is a logical unit of work (typically an HTTP request or a cron job). Run work inside
`logger.runTask()` to attribute all entries logged within it — including by nested `runTask()` calls
(subtasks) — to the same task:

```ts
await logger.runTask(async () => {
  logger.info('Processing order');

  await logger.runTask(async () => {
    logger.debug('Charging card');
  });

  await logger.runTask(async () => {
    logger.debug('Instructing warehouse robot to package order for delivery');
  });

  logger.info('Order processed');
});
```

- All subtasks of a root task share the root task's ID; each subtask gets a numeric path (e.g.
  `[0, 1]`).
- Errors thrown (or promise rejections) inside `runTask()` are logged at `ERROR` level and
  re-thrown.
- `logger.ensureTask(callback)` runs the callback inside the current task if there is one, otherwise
  starts a new one — useful in middleware that may or may not wrap an existing task.
- `logger.getTaskId()` returns the ID of the current task, if any.

Task awareness is what enables e.g. the fingers-crossed console handler to buffer and flush whole
tasks, or the elastic handler to attach per-task context to entries.

### Accessing plugins

```ts
logger.hasPlugin('console'); // check if plugin is available at runtime
logger.getPlugin('console'); // the registered plugin instance
```

## API reference

### `debugr()`

```ts
function debugr<Plugins extends Plugin[]>(...plugins: PluginList<Plugins>): Logger<Plugins>;
function debugr<Plugins extends Plugin[]>(
  ...plugins: AsyncPluginList<Plugins>
): Promise<Logger<Plugins>>;
```

Creates a `Logger` and registers all given plugins. Each argument may be a `Plugin`, a
`PluginInitializer`, or a promise of either; if any plugin resolves asynchronously, a
`Promise<Logger>` is returned once all plugins are registered.

### `class Logger`

| Member                                                                                  | Description                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `runTask<R>(callback: () => R): R`                                                      | Runs the callback as a (sub)task; errors are logged at `ERROR` level and re-thrown. Returns the callback's return value.                                                                       |
| `ensureTask<R>(callback: () => R): R`                                                   | Runs the callback in the current task, creating one if none is active.                                                                                                                         |
| `getTaskId(): string \| undefined`                                                      | ID of the current task, if running inside one.                                                                                                                                                 |
| `log(level, data)` / `log(level, message, data?)` / `log(level, message, error, data?)` | Logs a generic entry at an arbitrary numeric level.                                                                                                                                            |
| `trace()`, `debug()`, `info()`, `warning()`, `error()`, `fatal()`                       | Shortcuts for `log()` using predefined log levels.                                                                                                                                             |
| `add<T extends EntryType>(type: T, level: number, data: EntryData<T>): Promise<void>`   | Logs a structured entry of the given type. Entries are dispatched to all registered handlers; if a handler throws, the error is reported to the remaining handlers as an internal-level entry. |
| `hasPlugin(id: ID): boolean`                                                            | Whether a plugin with the given ID is registered.                                                                                                                                              |
| `getPlugin<ID>(id: ID, need?: boolean): GetPlugin<Plugins, ID>`                         | Returns the registered plugin; throws if unknown and `need` is not `false`.                                                                                                                    |

### `enum LogLevel`

| Name       | Value |
| ---------- | ----- |
| `INTERNAL` | `-1`  |
| `ALL`      | `0`   |
| `TRACE`    | `10`  |
| `DEBUG`    | `20`  |
| `INFO`     | `30`  |
| `WARNING`  | `40`  |
| `ERROR`    | `50`  |
| `FATAL`    | `60`  |

`INTERNAL` is reserved for reports about the logging system itself. Levels are plain numbers, so
custom values between the named ones are allowed.

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[slack]: https://github.com/cdn77/debugr/tree/main/plugins/slack
[express]: https://github.com/cdn77/debugr/tree/main/plugins/express
[apollo]: https://github.com/cdn77/debugr/tree/main/plugins/apollo
[http-common]: https://github.com/cdn77/debugr/tree/main/plugins/http-common
[graphql-common]: https://github.com/cdn77/debugr/tree/main/plugins/graphql-common
[sql-common]: https://github.com/cdn77/debugr/tree/main/plugins/sql-common
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
