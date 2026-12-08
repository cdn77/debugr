import type { EntryType, LogEntry, PluginManager } from '@debugr/core';
import { toGeneric } from '@debugr/core';
import { levelToValue, normalizeMap } from '@debugr/core/utils';
import type { ConsoleEntryFormatter } from '../types';
import * as styles from './consoleStyle';
import {
  type ConsoleFormatterPlugin,
  GenericConsoleFormatter,
  isConsoleFormatter,
} from './entries';
import {
  type ConsoleTimestampPreset,
  defaultColorMap,
  defaultFormatters,
  defaultLevelMap,
  timestampFormatters,
} from './maps';
import type {
  ConsoleColor,
  ConsoleStyle,
  ConsoleStyleName,
  ConsoleTimestampFormatter,
} from './types';

export class ConsoleTextFormatter implements ConsoleEntryFormatter {
  private readonly style: ConsoleStyle;
  private readonly levelMap: Map<number, string>;
  private readonly colorMap: Map<number, ConsoleColor>;
  private readonly formatTimestamp: ConsoleTimestampFormatter;
  private readonly formatters: Map<EntryType, ConsoleFormatterPlugin> = new Map();
  private readonly genericFormatter: GenericConsoleFormatter;

  public constructor(
    private readonly pluginManager: PluginManager,
    levelMap: Record<number, string> = {},
    colorMap: Record<number, ConsoleColor | ConsoleStyleName> = {},
    colors: boolean = detectColors(),
    timestamp: ConsoleTimestampFormatter | ConsoleTimestampPreset | boolean = true,
  ) {
    this.style = colors ? styles.ansi : styles.none;
    this.levelMap = normalizeMap({ ...defaultLevelMap, ...levelMap });
    this.colorMap = normalizeColorMap(this.style, { ...defaultColorMap, ...colorMap });
    this.formatTimestamp = createTimestampFormatter(this.style, timestamp);
    this.genericFormatter = new GenericConsoleFormatter();
  }

  public format(entry: LogEntry): string {
    const formatter = this.getFormatter(entry.type);

    return this.formatLines(
      entry.level,
      formatter
        ? formatter.format(entry.data, this.style)
        : this.genericFormatter.format(toGeneric(entry).data, this.style),
      entry.ts,
    );
  }

  private formatLines(level: number, content: string, ts: Date): string {
    const color = levelToValue(this.colorMap, level, this.style.blue);
    const lvl = levelToValue(this.levelMap, level, '??');
    const prefix = `${this.formatTimestamp(ts)}[${color(lvl)}] `;
    const indent = this.style.unstyle(prefix).replace(/./g, ' ');
    return `${prefix}${content.replace(/\n/g, `\n${indent}`)}`;
  }

  private getFormatter<T extends EntryType>(type: T): ConsoleFormatterPlugin<T> | undefined {
    let formatter = this.formatters.get(type);

    if (formatter) {
      return formatter;
    }

    formatter = this.pluginManager.find(isConsoleFormatter).find((p) => p.entryType === type);

    if (formatter) {
      this.formatters.set(type, formatter);
      return formatter;
    }

    const factory = defaultFormatters[type];

    if (!factory) {
      return undefined;
    }

    formatter = factory();
    this.formatters.set(type, formatter);
    this.pluginManager.register(formatter);
    return formatter;
  }
}

function detectColors(): boolean {
  return process.stdout.isTTY && !process.env.NO_COLOR?.length;
}

function normalizeColorMap(
  style: ConsoleStyle,
  map: Record<number, ConsoleColor | ConsoleStyleName>,
): Map<number, ConsoleColor> {
  return normalizeMap(
    Object.fromEntries(
      Object.entries(map).map(
        ([level, color]) =>
          [parseInt(level, 10), typeof color === 'string' ? style[color] : color] as [
            number,
            ConsoleColor,
          ],
      ),
    ),
  );
}

function createTimestampFormatter(
  style: ConsoleStyle,
  timestamp: ConsoleTimestampFormatter | ConsoleTimestampPreset | boolean,
): ConsoleTimestampFormatter {
  if (timestamp === false) {
    return () => '';
  }

  if (timestamp === true) {
    timestamp = 'full';
  }

  const format = typeof timestamp === 'string' ? timestampFormatters[timestamp] : timestamp;
  return (ts) => style.dim(format(ts)).concat(' ');
}
