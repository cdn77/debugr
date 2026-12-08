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
