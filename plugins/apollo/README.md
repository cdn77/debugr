# @debugr/apollo

[Apollo Server][apollo-server] collector for [Debugr][debugr].

This package provides `apolloCollector()` — a plugin that implements Apollo's `ApolloServerPlugin`
interface and logs every executed GraphQL operation as a structured `graphql.request` entry (query
type, operation name, top-level operations, minified document and variables), plus any errors the
server encounters as generic error entries.

## Installation

```bash
npm install @debugr/apollo @apollo/server graphql
```

`@apollo/server` and `graphql` are peer dependencies. You also need [`@debugr/core`][core] and at
least one handler package such as [`@debugr/console`][console] or [`@debugr/elastic`][elastic] to
produce output.

## Usage

Register the collector when creating the logger, then pass the plugin instance to Apollo Server:

```ts
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { apolloCollector } from '@debugr/apollo';
import { consoleHandler } from '@debugr/console';
import { debugr, LogLevel } from '@debugr/core';

const logger = debugr(apolloCollector({ level: LogLevel.INFO }), consoleHandler());

const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [logger.getPlugin('apollo')],
});

await startStandaloneServer(server, { listen: { port: 4000 } });
```

Every executed operation is then logged, e.g. in the console output:

```
12:34:56.789 [ii] GraphQL Query:
                    query GetUser($id: ID!) { getUser(id: $id) { id name } }
                  Variables:
                    id: 42
```

## API reference

### `apolloCollector(options?)`

Creates a plugin initializer that registers an `ApolloCollector` with the given options.

### Plugin options

| Option       | Type     | Default          | Description                                                         |
| ------------ | -------- | ---------------- | ------------------------------------------------------------------- |
| `level`      | `number` | `LogLevel.INFO`  | Level for `graphql.request` entries.                                |
| `errorLevel` | `number` | `LogLevel.ERROR` | Level for entries logged when the server encounters GraphQL errors. |

## License

[MIT][license]

[apollo-server]: https://www.apollographql.com/docs/apollo-server/
[debugr]: https://github.com/cdn77/debugr
[core]: https://github.com/cdn77/debugr/tree/main/core
[console]: https://github.com/cdn77/debugr/tree/main/plugins/console
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
