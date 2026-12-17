# @debugr/slack

Slack handler for [Debugr][debugr].

This package provides `slackHandler()` — a handler plugin that posts log entries at or above a
configurable threshold to a [Slack incoming webhook][slack-webhooks]. Useful for getting alerted
about errors in production without setting up a whole log aggregation stack.

## Installation

```bash
npm install @debugr/slack
```

You also need [`@debugr/core`][core]. Combine with collector packages and/or other handlers as
needed — entries are dispatched to all registered handlers, so the same entries can go to the
console, Elasticsearch and Slack.

## Usage

```ts
import { debugr, LogLevel } from '@debugr/core';
import { slackHandler } from '@debugr/slack';

const logger = debugr(
  slackHandler({
    webhookUrl: 'https://hooks.slack.com/services/XXX/YYY/ZZZ',
    threshold: LogLevel.FATAL,
  }),
);

logger.fatal('Something failed', err);
```

Entries below `threshold` are not posted (internal entries, which report problems in the logging
system itself, are never posted). Qualifying entries are posted as a Slack message; by default a
compact alert containing the entry type, message and the full entry as pretty-printed JSON.

### Custom message formatting

Provide a `formatter` to control the message body. It receives the log entry and returns a Slack
message payload (merged into the request body alongside `channel`, `username`, `icon_url` and
`icon_emoji`), or `undefined` to skip posting:

```ts
import type { MessageFormatter } from '@debugr/slack';

const format: MessageFormatter = (entry) => {
  if (entry.type !== 'generic') {
    return undefined; // only alert on generic entries
  }

  return {
    text: `:rotating_light: ${entry.data.message}`,
  };
};

slackHandler({ webhookUrl, threshold: LogLevel.FATAL, formatter: format });
```

## API reference

### `slackHandler(options)`

Returns the handler plugin instance (it needs no logger context, so unlike most Debugr plugins it is
not wrapped in an initializer function).

### Plugin options

| Option       | Type                | Default               | Description                                          |
| ------------ | ------------------- | --------------------- | ---------------------------------------------------- |
| `webhookUrl` | `string`            | —                     | **Required.** The incoming webhook URL to post to.   |
| `threshold`  | `number`            | `LogLevel.FATAL`      | Minimum level for entries to be posted.              |
| `channel`    | `string?`           | —                     | Channel to post to (if allowed by the webhook).      |
| `username`   | `string?`           | —                     | Username to post as.                                 |
| `iconUrl`    | `string?`           | —                     | URL of the message icon.                             |
| `iconEmoji`  | `string?`           | —                     | Emoji to use as the message icon (e.g. `:warning:`). |
| `formatter`  | `MessageFormatter?` | built-in alert format | Custom message formatter.                            |

### Types

| Type               | Description                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `MessageFormatter` | `(entry: LogEntry) => Record<string, any> \| undefined` — builds the Slack message payload. |

## License

[MIT][license]

[debugr]: https://github.com/cdn77/debugr
[slack-webhooks]: https://api.slack.com/messaging/webhooks
[core]: https://github.com/cdn77/debugr/tree/main/core
[license]: https://github.com/cdn77/debugr/blob/main/LICENSE.md
