import type { HandlerPlugin } from '@debugr/core';
import type {
  ConsoleColor,
  ConsoleStyleName,
  ConsoleTimestampFormatter,
  ConsoleTimestampPreset,
} from './formatters';

export type ConsoleTextFormatterOptions = {
  format?: 'text';
  levelMap?: Record<number, string>;
  colorMap?: Record<number, ConsoleColor | ConsoleStyleName>;
  colors?: boolean;
  timestamp?: ConsoleTimestampFormatter | ConsoleTimestampPreset | boolean;
};

export type ConsoleJsonFormatterOptions = {
  format: 'json';
};

export type ConsoleFormatterOptions = ConsoleTextFormatterOptions | ConsoleJsonFormatterOptions;

export type ConsoleHandlerOptions = ConsoleFormatterOptions & {
  taskThreshold?: undefined;
  threshold?: number;
};

export interface ConsoleHandler extends HandlerPlugin {
  readonly id: 'console';
}
