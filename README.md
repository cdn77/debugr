# Debugr

[![CI][ci-badge]][ci-workflow]

Debugr is an advanced, plugin-driven application logger for Node.js.

Instead of reducing every log message to a single line of text, Debugr works with **structured log
entries** — typed records carrying structured data: a plain message with an error and extra data, an
HTTP request or response, a GraphQL operation, a SQL query, or your own domain-specific entry types.
Plugins then collect, format and deliver those entries:

- **Collectors** hook into the frameworks you already use (Express, Insaner, Apollo Server,
  MikroORM, ...) and turn their events into structured entries.
- **Formatters** render structured entries for a specific output, e.g. pretty console text or
  Elasticsearch documents.
- **Handlers** deliver entries to their destination — the console, Elasticsearch or Slack.

Another core concept is the **task**: a logical unit of work, typically a single HTTP request or a
single cron job. Tasks are tracked transparently via `AsyncLocalStorage`, so every entry logged
within a task is automatically attributed to it (including nested subtasks). Handlers can take
advantage of this — for example the console handler can buffer all entries of a task and only print
them once the task produces an entry at or above a configured level, or the Elasticsearch handler
can attach per-task context data to every entry it indexes.

## Packages

| Package                                    | Role         | Description                                                                                  |
| ------------------------------------------ | ------------ | -------------------------------------------------------------------------------------------- |
| [`@debugr/core`][core]                     | core         | The `Logger` class, log levels, structured entry types, task tracking and the plugin system. |
| [`@debugr/apollo`][apollo]                 | collector    | Logs GraphQL requests and errors from [Apollo Server][apollo-server].                        |
| [`@debugr/express`][express]               | collector    | Logs HTTP requests, responses and uncaught errors from [Express][expressjs] 5.               |
| [`@debugr/insaner`][insaner]               | collector    | Logs HTTP requests, responses and errors from an [Insaner][insaner-npm] server.              |
| [`@debugr/mikroorm`][mikroorm]             | collector    | Logs queries and messages from [MikroORM][mikro-orm].                                        |
| [`@debugr/console`][console]               | handler      | Pretty (or JSON) console output, with optional per-task buffering.                           |
| [`@debugr/elastic`][elastic]               | handler      | Indexes entries into [Elasticsearch][elasticsearch], one index per entry type.               |
| [`@debugr/slack`][slack]                   | handler      | Posts entries above a threshold to a Slack webhook.                                          |
| [`@debugr/graphql-common`][graphql-common] | shared types | Definition of the `graphql.request` entry type and GraphQL utilities.                        |
| [`@debugr/http-common`][http-common]       | shared types | Definitions of the `http.request` / `http.response` entry types and HTTP utilities.          |
| [`@debugr/sql-common`][sql-common]         | shared types | Definition of the `sql.query` entry type.                                                    |
| [`@debugr/elastic-common`][elastic-common] | shared types | Typed Elasticsearch mapping definitions shared by `@debugr/elastic` and the UI.              |
| [`@debugr/ui`][ui]                         | application  | Web UI for browsing logs stored in Elasticsearch.                                            |

## Quick start

```bash
npm install @debugr/core @debugr/console
```

```ts
import { consoleHandler } from '@debugr/console';
import { debugr, LogLevel } from '@debugr/core';

const logger = debugr(consoleHandler({ threshold: LogLevel.INFO }));

logger.info('Hello, world!');
```

A more complete setup, collecting HTTP requests with Express and delivering them to both the console
and Elasticsearch:

```ts
import { consoleHandler } from '@debugr/console';
import { debugr, LogLevel } from '@debugr/core';
import { elasticHandler } from '@debugr/elastic';
import { expressCollector } from '@debugr/express';
import express from 'express';

const logger = debugr(
  expressCollector(),
  consoleHandler({ taskThreshold: LogLevel.WARNING }),
  elasticHandler({
    node: 'http://localhost:9200',
    index: 'my-app.{entryType}',
  }),
);

const collector = logger.getPlugin('express');
const app = express();

app.use(collector.createRequestHandler());

app.get('/', (req, res) => {
  logger.info('Handling request');
  res.send('Hello!');
});

app.use(collector.createErrorHandler());

app.listen(3000);
```

Every request is handled inside a task: the console handler buffers the task's entries and prints
them as a single tree if anything at or above `WARNING` happens, while the Elastic handler indexes
every entry with the task ID attached. See the individual package READMEs for details.

## Requirements

- Node.js >= 24 (enforced via `engines` / `engineStrict`)
- All published packages ship dual ESM/CJS builds with TypeScript type definitions.

## Development

The repository is a [pnpm][pnpm] workspace:

```bash
git clone https://github.com/cdn77/debugr.git
cd debugr
pnpm install

pnpm -r build    # build all packages
pnpm -r lint     # lint all packages
```

Layout:

- [`core/`][core] — `@debugr/core`
- [`plugins/`][plugins-dir] — collector, handler and shared-type packages
- [`ui/`][ui] — the log viewer application

## License

[MIT][license]

[ci-badge]: https://github.com/cdn77/debugr/actions/workflows/ci.yml/badge.svg
[ci-workflow]: https://github.com/cdn77/debugr/actions/workflows/ci.yml
[core]: https://github.com/cdn77/debugr/tree/main/core
[apollo]: https://github.com/cdn77/debugr/tree/main/plugins/apollo
[apollo-server]: https://www.apollographql.com/docs/apollo-server/
[express]: https://github.com/cdn77/debugr/tree/main/plugins/express
[expressjs]: https://expressjs.com/
[insaner]: https://github.com/cdn77/debugr/tree/main/plugins/insaner
[insaner-npm]: https://www.npmjs.com/package/insaner
[mikroorm]: https://github.com/cdn77/debugr/tree/main/plugins/mikroorm
[mikro-orm]: https://mikro-orm.io/
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[elasticsearch]: https://www.elastic.co/elasticsearch
[slack]: https://github.com/cdn77/debugr/tree/main/plugins/slack
[graphql-common]: https://github.com/cdn77/debugr/tree/main/plugins/graphql-common
[http-common]: https://github.com/cdn77/debugr/tree/main/plugins/http-common
[sql-common]: https://github.com/cdn77/debugr/tree/main/plugins/sql-common
[elastic-common]: https://github.com/cdn77/debugr/tree/main/plugins/elastic-common
[ui]: https://github.com/cdn77/debugr/tree/main/ui
[pnpm]: https://pnpm.io/
[plugins-dir]: https://github.com/cdn77/debugr/tree/main/plugins
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
