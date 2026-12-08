# @debugr/console

Console output handler for [Debugr][debugr].

This package provides `console.handler()` — a handler plugin that prints log entries to stdout. It
supports two output formats:

- **Text** — human-friendly output with optional colors, configurable level labels and timestamps,
  and pretty formatting for structured entry types (HTTP requests/responses, GraphQL documents, SQL
  queries).
- **JSON** — one JSON object per line, suitable for machine consumption.

It also supports a **fingers-crossed** mode, inspired by the Monolog PHP library: entries logged
inside tasks are buffered, and the whole task is printed only if it reaches a given level — rendered
as an ASCII tree visualizing the task/subtask structure. This keeps the console clean while
preserving full context for failing tasks.

## Installation

```bash
npm install @debugr/console
```

You also need [`@debugr/core`][core]; add collector packages such as [`@debugr/express`][express] or
[`@debugr/mikroorm`][mikroorm] as needed.

Optionally install [`@sqltools/formatter`][sqltools-formatter] (an optional peer dependency) to get
pretty-printed SQL queries in the text output.

## Usage

### Basic usage

```ts
import { console } from '@debugr/console';
import { debugr, LogLevel } from '@debugr/core';

const logger = debugr(console.handler({ threshold: LogLevel.INFO }));

logger.info('Hello, world!');
```

```
2026-12-15 12:34:56.789 [ii] Hello, world!
```

Entries below `threshold` are discarded (internal entries, used to report problems in the logging
system itself, are always printed).

### Fingers-crossed mode

Set `taskThreshold` to enable fingers-crossed mode:

```ts
const logger = debugr(
  console.handler({
    threshold: LogLevel.INFO,
    taskThreshold: LogLevel.WARNING,
  }),
);
```

- Entries logged outside any task are printed immediately (subject to `threshold`).
- Entries logged inside a task are buffered, together with their position in the task/subtask tree.
- When the root task finishes, its entries are printed as a single report — but only if at least one
  of them reached `taskThreshold`. Tasks that stayed below the threshold are never printed, keeping
  routine request logs out of your terminal.

### JSON output

```ts
const logger = debugr(console.handler({ format: 'json', threshold: LogLevel.DEBUG }));
```

Each entry is printed as a single line of JSON containing the entry's `type`, `ts`, `level` and
`data` (plus `task` / `subtask` when available):

```json
{
  "task": "0192f0aa-...",
  "subtask": [0],
  "type": "generic",
  "ts": "2026-12-15T12:34:56.789Z",
  "level": 30,
  "data": { "message": "Hello, world!" }
}
```

### Customizing text output

```ts
const logger = debugr(
  console.handler({
    levelMap: { [LogLevel.INFO]: 'info' }, // level label overrides
    colorMap: { [LogLevel.INFO]: 'magenta' }, // level color overrides
    colors: false, // disable ANSI colors
    timestamp: 'time', // 'full' | 'time' | false | (ts) => string
  }),
);
```

- `colors` defaults to automatic detection: enabled when stdout is a TTY and `NO_COLOR` is unset.
- `timestamp` defaults to `'full'` (or `'time'` in fingers-crossed mode); `'full'` prints
  `YYYY-MM-DD HH:mm:ss.SSS` in UTC, `'time'` prints only the time part. A custom function receives
  the `Date` and returns the string to print; `false` disables printing timestamps.
- `levelMap` and `colorMap` are merged over the built-in defaults (`cc`/`dd`/`ii`/`WW`/`EE`/`FF`
  labels for trace/debug/info/warning/error/fatal; trace and debug dim, info uncolored, warning
  yellow, error and fatal red, internal magenta). `colorMap` values may be a style name
  (`'blue' | 'dim' | 'magenta' | 'none' | 'red' | 'yellow'`) or any `(value: string) => string`
  function.

### Structured entries

The text formatter knows how to render the entry types provided by Debugr's shared-type packages
(which are dependencies of this package): `graphql.request`, `http.request`, `http.response` and
`sql.query`. The appropriate formatter is registered automatically the first time such an entry is
logged, e.g.:

```
2026-12-15 12:34:56.789 [ii] GET /users/42
                             accept: application/json
                             Client IP: 203.0.113.7
```

Entry types without a dedicated formatter fall back to the generic representation. The
`console.formatter()` export can be used to provide a formatter for additional entry types.

## API reference

### `console.handler(options?)`

Creates a plugin initializer for the console handler.

### `console.formatter(type, format)`

Creates a plugin initializer that registers a console formatter for the given entry type, rendering
entry data with the provided function. The format function accepts the entry data as the first
argument, and a `ConsoleStyle` object with the configured console style as the second. The
`ConsoleStyle` object has methods like `.dim()` and `.red()` which respect the configured `colorMap`
and `colors` options.

### Plugin options

| Option          | Type                                                             | Default                                        | Description                                                                           |
| --------------- | ---------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| `format`        | `'text' \| 'json'`                                               | `'text'`                                       | Output format.                                                                        |
| `threshold`     | `number`                                                         | `LogLevel.INFO`                                | Minimum level to print (applies to entries outside tasks).                            |
| `taskThreshold` | `number`                                                         | —                                              | Set to enable fingers-crossed mode; the level that triggers printing a finished task. |
| `levelMap`      | `Record<number, string>`                                         | built-ins                                      | Overrides for level labels.                                                           |
| `colorMap`      | `Record<number, ConsoleColor \| ConsoleStyleName>`               | built-ins                                      | Overrides for level colors.                                                           |
| `colors`        | `boolean`                                                        | auto                                           | Whether to use ANSI colors.                                                           |
| `timestamp`     | `ConsoleTimestampFormatter \| ConsoleTimestampPreset \| boolean` | `'full'` (or `'time'` in fingers-crossed mode) | Timestamp rendering.                                                                  |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[express]: https://github.com/cdn77/debugr/tree/main/plugins/express
[mikroorm]: https://github.com/cdn77/debugr/tree/main/plugins/mikroorm
[sqltools-formatter]: https://www.npmjs.com/package/@sqltools/formatter
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
