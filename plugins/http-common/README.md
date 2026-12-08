# @debugr/http-common

Shared definitions of the `http.request` and `http.response` entry types for [Debugr][debugr].

This package registers both entry types with [`@debugr/core`][core]'s `EntryTypes` interface (via
module augmentation) and provides their data types, plus a handful of HTTP utilities (status
messages, header filtering and normalization). It is a dependency of the packages that produce or
format HTTP entries — [`@debugr/express`][express], [`@debugr/insaner`][insaner],
[`@debugr/console`][console], and [`@debugr/elastic`][elastic] — so it is usually installed
transitively. Install it directly when you log HTTP traffic yourself or need the utilities.

## Installation

```bash
npm install @debugr/http-common
```

## Usage

With this package installed, `logger.add('http.request', ...)` and
`logger.add('http.response', ...)` are fully typed:

```ts
import { debugr, LogLevel } from '@debugr/core';
import { createHttpHeadersFilter } from '@debugr/http-common';

const filterHeaders = createHttpHeadersFilter(['authorization', 'cookie']);

logger.add('http.request', LogLevel.INFO, {
  method: 'GET',
  uri: '/users/42',
  headers: filterHeaders(incomingHeaders),
  ip: '203.0.113.7',
});

logger.add('http.response', LogLevel.INFO, {
  status: 200,
  headers: filterHeaders(responseHeaders),
});
```

## API reference

### Entry data types

| Type                                           | Description                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| `HttpRequestEntryData`                         | `{ method, uri, headers?, ip? }` — data of `http.request` entries. |
| `HttpResponseEntryData`                        | `{ status, headers? }` — data of `http.response` entries.          |
| `HttpRequestLogEntry` / `HttpResponseLogEntry` | `LogEntry<'http.request'>` / `LogEntry<'http.response'>`.          |
| `HttpHeaders`                                  | `[header: string]: number \| string \| string[] \| undefined`.     |
| `HeaderFilter`                                 | `(headers: HttpHeaders) => HttpHeaders`.                           |

### Utilities

| Function                                      | Description                                                                                                                                           |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createHttpHeadersFilter(exclude?: string[])` | Creates a `HeaderFilter` that replaces the values of the given (case-insensitive) header names with `**redacted**` and unwraps single-element arrays. |
| `formatHttpHeaders(headers)`                  | Formats headers as `name: value` lines (repeating the name for array values).                                                                         |
| `getHttpStatusMessage(status)`                | Returns the standard reason phrase for a status code (or `'(unknown)'`).                                                                              |
| `getHttpStatusOptions()`                      | All known statuses as `{ value, label }` pairs — used to build status filters in the [Debugr UI][ui].                                                 |
| `normalizeContentType(type?)`                 | Normalizes a `content-type` header value to lowercase, stripping parameters (e.g. `; charset=utf-8`).                                                 |
| `normalizeContentLength(length?)`             | Normalizes a `content-length` header value to a number.                                                                                               |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[express]: https://github.com/cdn77/debugr/tree/main/plugins/express
[insaner]: https://github.com/cdn77/debugr/tree/main/plugins/insaner
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[ui]: https://github.com/cdn77/debugr/tree/main/ui
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
