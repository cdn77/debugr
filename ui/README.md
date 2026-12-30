# @debugr/ui

Web application for browsing [Debugr][debugr] logs stored in Elasticsearch — the front-end
counterpart of the [`@debugr/elastic`][elastic] handler.

This is a private workspace package and is **not published to NPM**; it is built and deployed from
this repository. It is a [SvelteKit][sveltekit] application using the Node adapter.

## Features

- **Multiple backends** — connect to any number of Elasticsearch clusters; each is configured and
  logged into separately.
- **Login with Elasticsearch credentials** — usernames and passwords are verified against the
  cluster's security API and kept in a server-side session (in-memory, valid 24 hours, extended on
  activity).
- **Structured search** — build queries from typed filters over entry data and task context:
  fulltext, string (equals / prefix / regexp with Lucene regexp flags), enums, integers and floats
  with ranges, dates and date ranges, booleans, IP addresses (v4/v6/CIDR), key-value pairs and
  existence checks — combined with `and` / `or` logic per entry type and across entry types,
  restricted to a time range.
- **Task-oriented results** — matching entries are grouped by task; `and` searches across entry
  types only return tasks where every entry type matched. Each result links to a full task report.
- **Task reports** — all entries of a task in chronological order, visualizing subtask structure and
  context changes, with pretty-printed, syntax-highlighted SQL and GraphQL documents.
- **Custom entry types & context** — domain-specific entry types, context fields, custom level names
  and rendering rules are declared in the configuration file, so the UI understands your
  application's log data.

## Configuration

The application reads a `config.yml` file from `$PWD/etc/config.yml` or `$PWD/config.yml`. A fully
commented example is available at [`config.yml.example`][config-example].

```yaml
backends:
  # keys in this map are backend ids, used in URLs throughout the app
  my-cluster:
    # descriptive name shown in the UI (defaults to the backend id)
    name: My Elastic Cluster

    # one or more Elasticsearch nodes to connect to
    nodes: ['http://127.0.0.1:9200']

    # index pattern matching your application's configuration;
    # must contain the '{entryType}' placeholder, may contain wildcards ('*')
    indexPattern: 'my-app.development.week-*.{entryType}'

    # optional: additional log level names (merged over the built-in ones)
    levels:
      Notice: 35

    # optional: your application's task context mapping;
    # should mirror the context mapping configured in your app's `elasticHandler()`
    context:
      my-property:
        type: keyword
        ui:
          label: My Property

    # optional: custom entry types logged by your application
    entryTypes:
      auth:
        label: Authentication
        mappings:
          userId:
            type: keyword
            ui:
              label: User ID
          source:
            type: keyword
            ui:
              label: Source
              enum: { 'API Token': token, Session: session, Login: login }
          success:
            type: boolean
            ui:
              label: Success
        # optional rendering rules for this entry type (documented separately)
        render:
          - type: text
            content: |
              Authentication attempt for user {userId} via {source} {success|if("was successful", "failed")}
```

### Reference

| Option                       | Type                | Description                                                                                                                                                                     |
| ---------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backends`                   | map                 | Backend configurations, keyed by backend id.                                                                                                                                    |
| `backends.<id>.name`         | `string?`           | Display name; defaults to the backend id.                                                                                                                                       |
| `backends.<id>.nodes`        | `string[]`          | Elasticsearch node URLs (`http` / `https`).                                                                                                                                     |
| `backends.<id>.indexPattern` | `string`            | Index pattern; must contain `{entryType}`, may contain `*` wildcards.                                                                                                           |
| `backends.<id>.levels`       | `map<string, int>?` | Custom level names mapped to numeric values, merged over the built-in levels (`Internal` -1, `All` 0, `Trace` 10, `Debug` 20, `Info` 30, `Warning` 40, `Error` 50, `Fatal` 60). |
| `backends.<id>.context`      | mapping?            | Mapping of the task context fields, as configured in your app using `elasticHandler({ context: { mapping: ... } })`.                                                            |
| `backends.<id>.entryTypes`   | map?                | Custom entry types: `label` (required), `mappings` (data field mappings) and `render` (rendering rules).                                                                        |

Field mappings use the same format as [`@debugr/elastic-common`][elastic-common] mappings, including
the `ui` options (`label`, `enum`, `keys`) that drive field labels and filter value options in the
UI. Rendering rules come in three kinds — `text` (styled text with `{field}` placeholders), `data`
(render selected data properties) and `error` (render error fields) — and are documented separately.

### Pairing with `@debugr/elastic`

For the best experience, keep the UI configuration in sync with your application's logger setup:

- `indexPattern` should match the `index` option of `elasticHandler()` (wildcards are allowed, so
  e.g. `my-app.*.{entryType}` covers time-based index rotation).
- `context` should mirror the `context.mapping` passed to `elasticHandler()`.
- Custom entry types registered with `elasticMapping()` in your application should have a
  corresponding `entryTypes` entry here.

## Running

### Bare-metal

The following will clone the app sources from GitHub, install dependencies, build the UI app along
with its workspace dependencies, and finally pack the UI app with only its runtime dependencies into
a single distributable folder called `app`. You can then upload this folder to your server and
delete the rest.

```bash
git clone https://github.com/cdn77/debugr.git debugr
cd debugr
pnpm install --frozen-lockfile
pnpm --filter ui... build
pnpm --filter ui deploy --prod app
```

To run the app, simply run `node app`, with `app` being the path to the `app` folder produced by the
previous step. Note that the app will look for `etc/config.yml` or `config.yml` relative to the
current working directory at startup.

By default, the app will listen on `http://0.0.0.0:3000`. To adjust this, you can use environment
variables:

```shell
HOST=127.0.0.1 PORT=4000 ORIGIN=http://localhost:4000 node app
```

Typically, you'll need to set at least the `ORIGIN` variable, otherwise the app will fail with a 403
Forbidden HTTP error on login.

### Docker

The repository contains a simple working `Dockerfile` which you can use to run the app without
needing to deal with the build yourself.

```shell
wget https://github.com/cdn77/debugr/raw/refs/heads/main/ui/Dockerfile
docker build -t debugr-ui:latest
docker run -it --rm \
  --mount type=bind,src=config.yml,dst=/debugr/config.yml,ro \
  --env ORIGIN=http://localhost:3000 \
  --publish 3000:3000 \
  debugr-ui
```

The container is built without a config file; to provide a config file to the app, you must mount it
inside the container at runtime using the `--mount` argument. With Docker, you can mount the config
file directly as shown in the example above; Apple Containers currently cannot mount single files,
so you need to put the file inside a directory and then mount the entire directory as `/debugr/etc`
(so that the final path to the config inside the container is `/debugr/etc/config.yml`).

The app also needs the `ORIGIN` environment variable to be set, same as in a bare-metal setup.

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[elastic]: https://github.com/cdn77/debugr/tree/main/plugins/elastic
[sveltekit]: https://kit.svelte.dev/
[config-example]: https://github.com/cdn77/debugr/blob/main/ui/config.yml.example
[elastic-common]: https://github.com/cdn77/debugr/tree/main/plugins/elastic-common
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
