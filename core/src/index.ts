import { isPromise } from 'util/types';
import { Logger } from './logger';
import { PluginManager } from './pluginManager';
import type {
  AsyncPluginInitializer,
  AsyncPluginOrInitializer,
  Falsy,
  GetPlugins,
  Plugin,
  PluginOrInitializer,
} from './types';

export type { Logger } from './logger';
export * from './types';
export type { PluginManager } from './pluginManager';

export function debugr<Init extends PluginOrInitializer[]>(...init: Init): Logger<GetPlugins<Init>>;
export function debugr<Init extends AsyncPluginOrInitializer[]>(
  ...init: Init
): Promise<Logger<GetPlugins<Init>>>;
export function debugr(...plugins: AsyncPluginOrInitializer[]): Promise<Logger> | Logger {
  const manager = new PluginManager();
  const logger = new Logger(manager);
  const initializers: AsyncPluginInitializer[] = [];
  const asyncPlugins: Promise<Plugin | Falsy>[] = [];

  for (const pluginOrInit of plugins) {
    if (typeof pluginOrInit === 'function') {
      initializers.push(pluginOrInit);
    } else if (isPromise(pluginOrInit)) {
      asyncPlugins.push(
        pluginOrInit.then((plugin) =>
          typeof plugin === 'function' ? plugin(logger, manager) : plugin,
        ),
      );
    } else if (pluginOrInit) {
      manager.register(pluginOrInit);
    }
  }

  for (const init of initializers) {
    const plugin = init(logger, manager);

    if (isPromise(plugin)) {
      asyncPlugins.push(plugin);
    } else if (plugin) {
      manager.register(plugin);
    }
  }

  if (!asyncPlugins.length) {
    return logger;
  }

  return Promise.all(asyncPlugins).then((plugins) => {
    for (const plugin of plugins) {
      if (plugin) {
        manager.register(plugin);
      }
    }

    return logger;
  });
}
