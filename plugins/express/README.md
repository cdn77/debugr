# @debugr/express

[Express][expressjs] 5 collector for [Debugr][debugr].

This package provides `expressCollector()` — a plugin that logs every request and response as
structured `http.request` / `http.response` entries, handles uncaught errors, and wraps each request
in a [task][core] so all entries logged while handling it are attributed to the same task.

## Installation

```bash
npm install @debugr/express express
```

`express` (^5) is a peer dependency. You also need [`@debugr/core`][core] and at least one handler
package such as [`@debugr/console`][console] or [`@debugr/elastic`][elastic] to produce output.

## Usage

Register the collector when creating the logger, then mount the middleware and error handler it
provides:

```ts
import { consoleHandler } from '@debugr/console';
import { debugr } from '@debugr/core';
import { expressCollector } from '@debugr/express';
import express from 'express';

const logger = debugr(expressCollector(), consoleHandler());

const collector = logger.getPlugin('express');
const app = express();

app.use(collector.createRequestHandler());

app.get('/users/:id', (req, res) => {
  logger.info('Handling request', { id: req.params.id });
  res.json({ id: req.params.id });
});

// ... other routes

app.use(collector.createErrorHandler());

app.listen(3000);
```

- `createRequestHandler()` returns an Express middleware that starts a task for the request, logs
  the `http.request` entry and logs the `http.response` entry when the response finishes.
- `createErrorHandler()` returns an Express error middleware that logs the error (at
  `uncaughtLevel`) before passing it on.
- Responses with a status code of 500+ (or 400+ when `e4xx` is enabled) are logged at `errorLevel`
  instead of `level`.
- Sensitive headers are redacted by default; see the options below.

## API reference

### `expressCollector(options?)`

Creates a plugin initializer that registers an `ExpressCollector` with the given options.

### Plugin options

| Option                    | Type       | Default                                                                    | Description                                                                                                                                        |
| ------------------------- | ---------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `level`                   | `number`   | `LogLevel.INFO`                                                            | Level for request/response entries.                                                                                                                |
| `errorLevel`              | `number`   | `LogLevel.ERROR`                                                           | Level for error responses (status >= 500, or >= 400 with `e4xx`).                                                                                  |
| `uncaughtLevel`           | `number`   | `errorLevel`                                                               | Level for uncaught errors logged by the error handler.                                                                                             |
| `e4xx`                    | `boolean`  | `false`                                                                    | Whether 4xx responses are also logged at `errorLevel`.                                                                                             |
| `excludeHeaders`          | `string[]` | `['Authorization', 'Cookie']` for requests, `['Set-Cookie']` for responses | Header names (case-insensitive) whose values are redacted. Patterns are matched literally; use `request` / `response` for per-direction overrides. |
| `request.excludeHeaders`  | `string[]` | `excludeHeaders`                                                           | Redacted request headers.                                                                                                                          |
| `response.excludeHeaders` | `string[]` | `excludeHeaders`                                                           | Redacted response headers.                                                                                                                         |

Matching headers have their values replaced with `**redacted**` (they are not removed, so the
_presence_ of e.g. an `Authorization` header is still visible, just not its value).

### Public API

| Method                                      | Description                                                        |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `createRequestHandler(): Handler`           | Express middleware logging the request and response within a task. |
| `createErrorHandler(): ErrorRequestHandler` | Express error middleware logging uncaught errors.                  |

## License

[MIT][license]

[expressjs]: https://expressjs.com/
[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
