import type { StringEnumOption, NumericEnumOption, EnumDefinition } from '@debugr/elastic-common';

function isStringList(
  values: StringEnumOption[] | NumericEnumOption[] | string[],
): values is string[] {
  return values.length > 0 && typeof values[0] === 'string';
}

export function normalizeEnumOptions(
  values: NumericEnumOption[] | Record<string, number>,
): NumericEnumOption[];
export function normalizeEnumOptions(
  values: StringEnumOption[] | Record<string, string> | string[],
): StringEnumOption[];
export function normalizeEnumOptions(
  values: EnumDefinition,
): StringEnumOption[] | NumericEnumOption[];
export function normalizeEnumOptions(
  values: EnumDefinition,
): StringEnumOption[] | NumericEnumOption[] {
  if (!Array.isArray(values)) {
    values = Object.entries(values).map(([label, value]) => ({ value, label }));
  }

  if (isStringList(values)) {
    values = (values as string[]).map((value) => ({ value, label: value }));
  }

  return values;
}

export const invalidReset = [
  'aria-invalid:ring-0',
  'dark:aria-invalid:ring-0',
  'aria-invalid:border-transparent',
  'dark:aria-invalid:border-transparent',
].join(' ');

export const invalidClasses = [
  invalidReset,
  'aria-invalid:bg-destructive/30',
  'dark:aria-invalid:bg-destructive/20',
].join(' ');
