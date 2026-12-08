export function isObject(value: any): value is object {
  return typeof value === 'object' && value !== null;
}

export function isPlainObject(value: any): value is object {
  if (!isObject(value)) {
    return false;
  }

  const ctor = value.constructor ?? null;
  const proto = Object.getPrototypeOf(value);
  return (ctor === Object || ctor === null) && (proto === Object.prototype || proto === null);
}

export function isEmpty(o: Record<string, any> | undefined): boolean {
  return !o || !Object.keys(o).length;
}

export function killRecursion<T>(value: T, visited?: WeakSet<any>): T;
export function killRecursion<T>(value: T, visited: WeakSet<any> = new WeakSet()): any {
  if (!isObject(value)) {
    return value;
  }

  if (visited.has(value)) {
    return '**recursion**';
  }

  visited.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => killRecursion(item, visited));
  }

  if (value instanceof Map) {
    return new Map(map(value, ([k, v]) => [killRecursion(k, visited), killRecursion(v, visited)]));
  }

  if (value instanceof Set) {
    return new Set(map(value, (v) => killRecursion(v, visited)));
  }

  if (!isPlainObject(value)) {
    return value;
  }

  const cloned = Object.create(Object.getPrototypeOf(value)) as typeof value;

  for (const [k, v] of Object.entries(value)) {
    cloned[k as keyof typeof value] = killRecursion(v, visited);
  }

  return cloned;
}

export function* map<T, R>(src: Iterable<T>, cb: (value: T) => R): Iterable<R> {
  for (const value of src) {
    yield cb(value);
  }
}
