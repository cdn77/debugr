import type { HandlerPlugin, LogEntry } from '@debugr/core';
import { LogLevel, PluginKind } from '@debugr/core';
import type { SlackHandlerOptions } from './types';

export class SlackHandler implements HandlerPlugin {
  public readonly id = 'slack';
  public readonly kind = PluginKind.Handler;

  private readonly threshold: number;

  public constructor(private readonly options: SlackHandlerOptions) {
    this.threshold = options.threshold ?? LogLevel.FATAL;
  }

  public async log(entry: LogEntry): Promise<void> {
    if (entry.level === LogLevel.INTERNAL || entry.level < this.threshold) {
      return;
    }

    const body = this.options.formatter
      ? this.options.formatter(entry)
      : this.defaultFormatter(entry);

    if (!body) {
      return;
    }

    await fetch(this.options.webhookUrl, {
      method: 'post',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: this.options.channel,
        username: this.options.username,
        icon_url: this.options.iconUrl,
        icon_emoji: this.options.iconEmoji,
        ...body,
      }),
    });
  }

  private defaultFormatter(entry: LogEntry): Record<string, any> {
    return {
      text: `:warning: *Alert* :warning:

>>>*Alert message:* ${entry.type === 'generic' ? entry.data.message : entry.type}

*Full error:*
\`\`\`
${JSON.stringify(entry, null, 2)}
\`\`\`
`,
    };
  }
}
