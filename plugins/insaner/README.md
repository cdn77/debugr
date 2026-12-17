# @debugr/insaner

[Insaner][insaner-npm] collector for [Debugr][debugr].

This package provides `insanerCollector()` — a plugin that logs every request and response of an
Insaner `HttpServer` as structured `http.request` / `http.response` entries, logs request errors,
and wraps each request in a [task][core] so all entries logged while handling it are attributed to
the same task.

## Installation

```bash
npm install @debugr/insaner insaner
```

`insaner` (^1) is a peer dependency. You also need [`@debugr/core`][core] and at least one handler
package such as [`@debugr/console`][console] or [`@debugr/elastic`][elastic] to produce output.

## Usage

Register the collector when creating the logger, then install it into your server:

```ts
import { consoleHandler } from '@debugr/console';
import { debugr } from '@debugr/core';
import { insanerCollector } from '@debugr/insaner';
import { HttpServer, Router, SimpleRoute, TextResponse } from 'insaner';

const logger = debugr(insanerCollector(), consoleHandler());

const router = new Router();
router.add(new SimpleRoute(/^\/hello$/, ['GET']), () => new TextResponse('Hello!'));

const server = new HttpServer(router);
logger.getPlugin('insaner').install(server);

await server.listen(3000);
```

`install(server)` registers a middleware that ensures a task for each request and hooks the server's
`request`, `response` and `request-error` events. Responses with a status code of 500+ (or 400+ when
`e4xx` is enabled) are logged at `errorLevel`; sensitive headers are redacted by default.

## API reference

### `insanerCollector(options?)`

Creates a plugin initializer that registers an `InsanerCollector` with the given options.

### Plugin options

| Option                    | Type       | Default                                                                    | Description                                                                                                        |
| ------------------------- | ---------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `level`                   | `number`   | `LogLevel.INFO`                                                            | Level for request/response entries.                                                                                |
| `errorLevel`              | `number`   | `LogLevel.ERROR`                                                           | Level for error responses (status >= 500, or >= 400 with `e4xx`).                                                  |
| `uncaughtLevel`           | `number`   | `errorLevel`                                                               | Level for request errors.                                                                                          |
| `e4xx`                    | `boolean`  | `false`                                                                    | Whether 4xx responses are also logged at `errorLevel`.                                                             |
| `excludeHeaders`          | `string[]` | `['Authorization', 'Cookie']` for requests, `['Set-Cookie']` for responses | Header names (case-insensitive) whose values are redacted. Use `request` / `response` for per-direction overrides. |
| `request.excludeHeaders`  | `string[]` | `excludeHeaders`                                                           | Redacted request headers.                                                                                          |
| `response.excludeHeaders` | `string[]` | `excludeHeaders`                                                           | Redacted response headers.                                                                                         |

Matching headers have their values replaced with `**redacted**` (they are not removed, so the
_presence_ of e.g. an `Authorization` header is still visible, just not its value).

### Public API

| Method                              | Description                                        |
| ----------------------------------- | -------------------------------------------------- |
| `install(server: HttpServer): void` | Wires the collector into the given Insaner server. |

## License

[MIT][license]

[insaner-npm]: https://www.npmjs.com/package/insaner
[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
