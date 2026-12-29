export const invalid = Symbol('invalid value');

export function resolvePath(root: unknown, path: string): any {
  return resolveKeys(root, path.split(/\./g));
}

function resolveKeys(root: unknown, keys: string[]): any {
  let cursor = root;

  for (let i = 0; i < keys.length; ++i) {
    if (typeof cursor !== 'object' || cursor === null) {
      return invalid;
    }

    const key = keys[i];

    if (Array.isArray(cursor)) {
      if (key === '*') {
        return cursor.map((value) => resolveKeys(value, keys.slice(i + 1)));
      } else if (/^\d+$/.test(key)) {
        cursor = cursor[parseInt(key, 10)];
      }
    } else {
      cursor = cursor[key as keyof typeof cursor];
    }
  }

  return cursor;
}
