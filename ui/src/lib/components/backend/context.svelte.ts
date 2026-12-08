import { createContext } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import type { BackendConfig, EntryTypeDefinition, Mapping } from '#lib/common/config.ts';

type BackendData = Pick<BackendConfig, 'id' | 'name' | 'levels' | 'context' | 'entryTypes'> & {
  user: string;
  login: string;
};

export class BackendMap {
  private readonly backends: SvelteMap<string, BackendContext>;
  private current?: BackendContext;

  constructor(backends: () => Iterable<BackendData>, current: () => string | undefined) {
    this.backends = $derived(
      new SvelteMap(Iterator.from(backends()).map((data) => [data.id, new BackendContext(data)])),
    );

    this.current = $derived.by(() => {
      const id = current();
      return id !== undefined ? this.backends.get(id) : undefined;
    });
  }

  getCurrent(need?: true): BackendContext;
  getCurrent(need: false): BackendContext | undefined;
  getCurrent(need: boolean = true): BackendContext | undefined {
    if (need && !this.current) {
      throw new Error(`No backend selected`);
    }

    return this.current;
  }

  get(id: string): BackendContext {
    const ctx = this.backends.get(id);

    if (!ctx) {
      throw new Error(`Unknown backend: '${id}'`);
    }

    return ctx;
  }

  list(): BackendContext[] {
    return [...this.backends.values()];
  }
}

export class BackendContext {
  readonly levels: Map<string, number>;

  constructor(private readonly data: BackendData) {
    this.levels = $derived(new SvelteMap(this.data.levels));
  }

  get id(): string {
    return this.data.id;
  }

  get user(): string {
    return this.data.user;
  }

  get login(): string {
    return this.data.login;
  }

  get name(): string {
    return this.data.name;
  }

  get context(): Record<string, Mapping> {
    return this.data.context;
  }

  get entryTypes(): Record<string, EntryTypeDefinition> {
    return this.data.entryTypes;
  }
}

const [getBackendMap, setBackendMap] = createContext<BackendMap>();

export function getBackends(): BackendContext[] {
  return getBackendMap().list();
}

export function initBackendMap(
  backends: () => Iterable<BackendData>,
  current: () => string | undefined,
): void {
  setBackendMap(new BackendMap(backends, current));
}

export function getCurrentBackend(need?: true): BackendContext;
export function getCurrentBackend(need: false): BackendContext | undefined;
export function getCurrentBackend(need: boolean = true): BackendContext | undefined {
  return getBackendMap().getCurrent(need as false);
}
