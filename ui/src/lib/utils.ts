import { isBox, type ReadableBox } from 'svelte-toolbelt';

export { cn } from 'cn';

export type WithoutChild<T> = T extends { child?: any } ? Omit<T, 'child'> : T;
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, 'children'> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };

export function track<T>(value: T, ...deps: any[]): T;
export function track<T>(value: T): T {
  return value;
}

export type BoxFlatten<R extends Record<string, unknown>> = {
  [K in keyof R]: R[K] extends ReadableBox<infer T> ? T : R[K];
};

export function flattenBox<R extends Record<string, unknown>>(boxes: R): BoxFlatten<R> {
  return Object.entries(boxes).reduce((o, [key, value]) => {
    if (isBox(value)) {
      Object.defineProperty(o, key, {
        enumerable: true,
        get: () => value.current,
      });
    } else {
      Object.defineProperty(o, key, { value });
    }

    return o;
  }, {} as BoxFlatten<R>);
}
