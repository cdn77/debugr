import { sep as pathSeparator } from 'node:path';
import { isObject } from './objects';

export function normalizeMap<K extends number, V>(map: Partial<Record<K, V>>): Map<K, V> {
  return new Map(
    Object.entries(map)
      .map(([level, value]) => [parseInt(level, 10), value] as [K, V])
      .sort(([a], [b]) => a - b),
  );
}

export function levelToValue<V>(map: Map<number, V>, level: number, fallback?: V): V {
  const exact = map.get(level);

  if (exact) {
    return exact;
  }

  for (const [l, v] of map.entries()) {
    if (level > l) {
      return v;
    }
  }

  return fallback ?? map.values().next().value!;
}

export function indent(str: string, level: number = 1): string {
  const indent: string = '  '.repeat(level);
  return unindent(str).replace(/^(?!$)/gm, indent);
}

export function unindent(str: string): string {
  const match = str.trimEnd().match(/^([ \t]+)[^\n]*(?:\n+\1[^\n]*)*$/);
  const pattern = match ? `^(?:\\s+$|${match[1]})` : '^\\s+$';
  return str.replace(new RegExp(pattern, 'gm'), '');
}

export function isMultiline(value: string): boolean {
  return value.includes('\n');
}

export function pad(n: number): string | number {
  return n > 9 ? n : `0${n}`;
}

export function pad3(n: number): string | number {
  return n > 99 ? n : `0${pad(n)}`;
}

export function escapeRe(pattern: string): string {
  return pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let prefix: RegExp | false;

export function cleanUpStackTrace(trace: string): string;
export function cleanUpStackTrace(trace?: string): string | undefined;
export function cleanUpStackTrace(trace?: string): string | undefined {
  if (trace === undefined) {
    return undefined;
  }

  trace = unindent(trace.replace(/^.+\n/, ''));
  prefix ??= resolvePrefix(trace);

  if (prefix) {
    trace = trace.replace(prefix, '');
  }

  return trace;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) {
    return `${(bytes / 1e9).toFixed(2)} GB`;
  } else if (bytes >= 1e6) {
    return `${(bytes / 1e6).toFixed(2)} MB`;
  } else if (bytes >= 1e3) {
    return `${(bytes / 1e3).toFixed(2)} KB`;
  } else {
    return `${bytes} B`;
  }
}

export function formatData(data: any): string {
  const visited: any[] = [];
  return formatValue(data);

  function formatValue(value: any): string {
    if (visited.includes(value)) {
      return '**RECURSION**';
    } else if (isObject(value)) {
      visited.push(value);
    }

    if (value === undefined) {
      return 'undefined';
    } else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      return JSON.stringify(value);
    } else if (typeof value === 'string') {
      return value.indexOf('\n') > -1 ? `|\n${indent(value)}` : value;
    } else if (Array.isArray(value)) {
      return !value.length
        ? '[]'
        : value
            .map((v) => {
              const o = formatValue(v);
              return `- ${isObject(v) || isMultiline(o) ? indent(o).trimStart() : o}`;
            })
            .join('\n');
    } else if (typeof value === 'function') {
      return value.name
        ? `function ${value.name}(${value.length})`
        : `anonymous function(${value.length})`;
    } else if (typeof value.toJSON === 'function') {
      return formatValue(value.toJSON());
    } else {
      const pairs = Object.entries(value);

      return !pairs.length
        ? '{}'
        : pairs
            .map(([k, v]) => {
              const o = formatValue(v);
              return `${k}:${isObject(v) || isMultiline(o) ? `\n${indent(o)}` : ` ${o}`}`;
            })
            .join('\n');
    }
  }
}

function resolvePrefix(trace: string): RegExp | false {
  const dirname = typeof __dirname === 'string' ? __dirname : import.meta.dirname;

  if (!dirname) {
    return false;
  }

  const tree = dirname.split(pathSeparator);
  let best: { prefix: string; count: number } | undefined;
  let prefix = '';

  for (const dir of tree) {
    prefix = `${prefix}${dir}${pathSeparator}`;

    if (prefix === pathSeparator) {
      continue;
    }

    const matches = [...trace.matchAll(new RegExp(escapeRe(prefix), 'g'))];

    if (!best || matches.length >= best.count) {
      best = {
        prefix,
        count: matches.length,
      };
    }
  }

  return best && best.count > 1 ? new RegExp(escapeRe(best.prefix), 'g') : false;
}
