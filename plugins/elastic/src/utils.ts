export function proxyFromParent<T extends Record<string, any>>(parent: Partial<T>): Partial<T> {
  return new Proxy({} as Partial<T>, {
    get(target, property) {
      return Reflect.has(target, property)
        ? target[property as keyof T]
        : parent[property as keyof T];
    },
    set(target, property, value) {
      target[property as keyof T] = value;
      return true;
    },
    has(target, property) {
      return Reflect.has(target, property) || Reflect.has(parent, property);
    },
    deleteProperty(target, property) {
      delete target[property as keyof T];
      return true;
    },
    getOwnPropertyDescriptor(target, property) {
      return Reflect.has(target, property)
        ? Reflect.getOwnPropertyDescriptor(target, property)
        : Reflect.getOwnPropertyDescriptor(parent, property);
    },
    ownKeys(target) {
      return [...new Set([...Object.keys(target), ...Object.keys(parent)])];
    },
  });
}

type LazyState<T, P> = {
  value: Promise<T>;
  param: P;
};

export function lazy<T>(compute: () => Promise<T>): PromiseLike<T>;
export function lazy<T, P>(getParam: () => P, compute: (param: P) => Promise<T>): PromiseLike<T>;
export function lazy<T, P>(
  computeOrGetParam: (() => Promise<T>) | (() => P),
  maybeCompute?: (param: P) => Promise<T>,
): PromiseLike<T> {
  const [getParam, compute] = maybeCompute
    ? [computeOrGetParam as () => P, maybeCompute]
    : [undefined, computeOrGetParam as () => Promise<T>];
  let state: LazyState<T, P>;

  return {
    async then<R>(fn: (v: T) => Promise<R> | R): Promise<R> {
      const param = getParam?.() as P;

      if (!state || state.param !== param) {
        state = {
          value: compute(param),
          param,
        };
      }

      return fn(await state.value);
    },
  };
}

export type SemVer = {
  version: string;
  gte(version: string): boolean;
};

export function semver(version: string): SemVer {
  const [major, minor, patch] = semver.parse(version);

  return {
    version,
    gte(v: string): boolean {
      const [m, i, p] = semver.parse(v);
      return major > m || (major === m && (minor > i || (minor === i && patch >= p)));
    },
  };
}

semver.parse = (version: string): [major: number, minor: number, patch: number] => {
  const match = version.match(/^(\d+)(?:\.(\d+)(?:\.(\d+).*)?)?$/);

  if (!match) {
    throw new Error(`Invalid version string: '${version}'`);
  }

  return [parseInt(match[1], 10), parseInt(match[2] ?? '0', 10), parseInt(match[3] ?? '0', 10)];
};
