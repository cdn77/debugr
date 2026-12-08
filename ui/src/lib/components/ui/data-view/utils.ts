type MkInfo<T extends string, V> = { type: T; value: V; multiline?: boolean };
export type StringInfo = MkInfo<'string', string>;
export type NumberInfo = MkInfo<'number', number>;
export type BooleanInfo = MkInfo<'boolean', boolean>;
export type ArrayInfo = MkInfo<'array', unknown[]>;
export type ObjectInfo = MkInfo<'object', Record<string, unknown>>;
export type EmptyInfo = MkInfo<'empty', undefined | null>;

export type ValueInfo = StringInfo | NumberInfo | BooleanInfo | ArrayInfo | ObjectInfo | EmptyInfo;

export function getValueInfo(value: unknown): ValueInfo;
export function getValueInfo(value: unknown): { type: string; value: any; multiline?: boolean } {
  let type: string = typeof value;
  let multiline: boolean | undefined = undefined;

  if (type === 'object') {
    type = value === null ? 'empty' : Array.isArray(value) ? 'array' : 'object';

    if (type === 'array') {
      multiline = (value as unknown[]).length > 0;
    } else if (type === 'object') {
      multiline = Object.keys(value as Record<string, any>).length > 0;
    }
  } else if (type === 'undefined') {
    type = 'empty';
  } else if (type === 'function' || type === 'symbol') {
    type = 'string';
    value = unindent((value as any).toString());
  }

  if (type === 'string') {
    multiline = (value as string).includes('\n');
  }

  return { type, value, multiline };
}

export function count(items: ArrayLike<unknown>, label: string): string {
  const s = items.length === 1 ? '' : 's';
  return `${items.length} ${label}${s}`;
}

function unindent(src: string): string {
  const match = src.match(/^[^\n]*\n([ \t]+)[^\n]*(?:\n+\1[^\n]*)*\s*$/);
  return match ? src.replace(new RegExp(`^${match[1]}`, 'gm'), '') : src;
}
