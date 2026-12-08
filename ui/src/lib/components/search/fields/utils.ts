import type { StringEnumOption, NumericEnumOption, EnumDefinition } from '@debugr/elastic-common';

function isStringList(
  values: StringEnumOption[] | NumericEnumOption[] | string[],
): values is string[] {
  return values.length > 0 && typeof values[0] === 'string';
}

export function normalizeEnumOptions(values: EnumDefinition): [StringEnumOption[], boolean] {
  if (!Array.isArray(values)) {
    values = Object.entries(values).map(([label, value]) => ({ value, label }));
  }

  if (isStringList(values)) {
    values = (values as string[]).map((value) => ({ value, label: value }));
  }

  return [values as StringEnumOption[], typeof values[0]?.value === 'number'];
}
