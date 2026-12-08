export function arr<T>(value: T[] | T | undefined | null): T[] {
  return !Array.isArray(value) ? (value !== undefined && value !== null ? [value] : []) : value;
}

export function str(value: string[] | string | undefined | null, separator: string = ''): string {
  return arr(value).join(separator);
}
