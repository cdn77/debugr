import { SlackHandler } from './slackHandler';
import type { SlackHandlerOptions } from './types';

export type { SlackHandler } from './slackHandler';
export * from './types';

export function slackHandler(options: SlackHandlerOptions): SlackHandler {
  return new SlackHandler(options);
}
