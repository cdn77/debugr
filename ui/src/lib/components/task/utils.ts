import { LogLevel } from '#lib/common/types.ts';

const levelMap: Map<number, string> = new Map([
  [LogLevel.FATAL, 'bg-fuchsia-400 dark:bg-fuchsia-600'],
  [LogLevel.ERROR, 'bg-red-300 dark:bg-red-700'],
  [LogLevel.WARNING, 'bg-orange-200 dark:bg-orange-500'],
  [LogLevel.INFO, 'bg-blue-200 dark:bg-blue-500'],
  [LogLevel.ALL, 'bg-gray-200 dark:bg-gray-500'],
  [LogLevel.INTERNAL, 'bg-pink-400 dark:bg-pink-600'],
]);

export function levelClass(level: number): string | undefined {
  for (const [threshold, cls] of levelMap) {
    if (level >= threshold) {
      return cls;
    }
  }

  return undefined;
}
