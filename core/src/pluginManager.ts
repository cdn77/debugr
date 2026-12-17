import type { Plugin, PluginTypeGuard } from './types';

export class PluginManager {
  private readonly plugins: Map<string, Plugin> = new Map();
  private readonly cache: Map<PluginTypeGuard<any>, Plugin[]> = new Map();

  public register(plugin: Plugin): void {
    this.plugins.set(plugin.id, plugin);
    this.cache.clear();
  }

  public has(id: string): boolean {
    return this.plugins.has(id);
  }

  public get(id: string, need?: true): Plugin;
  public get(id: string, need: false): Plugin | undefined;
  public get(id: string, need: boolean = true): Plugin | undefined {
    const plugin = this.plugins.get(id);

    if (need && !plugin) {
      throw new Error(`Unknown plugin: ${id}`);
    }

    return plugin;
  }

  public find<T extends Plugin>(predicate: PluginTypeGuard<T>): T[] {
    const cached = this.cache.get(predicate);

    if (cached) {
      return cached as T[];
    }

    const plugins = [...this.plugins.values()].filter(predicate);
    this.cache.set(predicate, plugins);
    return plugins;
  }
}
