import type { LogEntry } from '@debugr/core';

export type MessageFormatter = (entry: LogEntry) => Record<string, any> | undefined;

export interface SlackHandlerOptions {
  webhookUrl: string;
  threshold?: number;
  channel?: string;
  username?: string;
  iconUrl?: string;
  iconEmoji?: string;
  formatter?: MessageFormatter;
}
