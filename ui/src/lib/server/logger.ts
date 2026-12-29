import { AsyncLocalStorage } from 'async_hooks';
import { inspect } from 'node:util';

export type LogEntry = {
  message: any;
  stack?: string;
};

const storage: AsyncLocalStorage<LogEntry[]> = new AsyncLocalStorage();

async function run<R>(cb: () => R): Promise<R> {
  return storage.run([], async () => {
    try {
      return await cb();
    } catch (e: unknown) {
      flush();
      throw e;
    }
  });
}

function dump(): LogEntry[] {
  const store = storage.getStore() ?? [];
  return store.splice(0, store.length);
}

function flush(): void {
  for (const entry of dump()) {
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
log.dump = dump;
log.run = run;
