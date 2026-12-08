import { AsyncLocalStorage } from 'async_hooks';
import { inspect } from 'node:util';

type LogEntry = {
  message: any;
  stack?: string;
};

const storage: AsyncLocalStorage<LogEntry[]> = new AsyncLocalStorage();

export async function withLogger<R>(cb: () => R): Promise<R> {
  return storage.run([], async () => {
    try {
      return await cb();
    } catch (e: unknown) {
      flush();
      throw e;
    }
  });
}

function flush(): void {
  const store = storage.getStore() ?? [];
  const entries = store.splice(0, store.length);

  for (const entry of entries) {
    console.log(
      typeof entry.message === 'string'
        ? entry.message
        : inspect(entry.message, { depth: 20, colors: true }),
    );

    if (entry.stack !== undefined) {
      console.log(`\x1b[2m${entry.stack}\x1b[22m`);
    }
  }
}

export function log(message: any, stack?: string): void {
  storage.getStore()?.push({ message, stack });
}

log.flush = flush;
