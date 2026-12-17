import { AsyncLocalStorage } from 'async_hooks';
import type { PluginManager } from './pluginManager';
import { Task } from './task';
import type {
  EntryData,
  EntryType,
  GetPlugin,
  HandlerPlugin,
  Plugin,
  PluginId,
  TaskContextForPlugin,
} from './types';
import { isHandlerPlugin, isTaskAwarePlugin, LogLevel } from './types';
import { isPlainObject, map, wrapPromise } from './utils';

export class Logger<Plugins extends Plugin[] = any[]> {
  private readonly taskContextStore: AsyncLocalStorage<Task> = new AsyncLocalStorage();

  public constructor(private readonly pluginManager: PluginManager) {}

  public runTask<R>(callback: () => R): R {
    const parent = this.taskContextStore.getStore();
    const task = parent ? parent.addChild() : new Task();
    const taskAwarePlugins = new Map(
      this.pluginManager
        .find(isTaskAwarePlugin)
        .map((plugin) => [plugin, task.getPluginContext(plugin.id)]),
    );

    return this.taskContextStore.run(task, () =>
      wrapPromise(
        () => {
          for (const [plugin, context] of taskAwarePlugins) {
            context.data = plugin.beginTask(context);
          }

          return callback();
        },
        {
          catch: (e) => {
            this.error(e);
            throw e;
          },
          finally: () => {
            for (const [plugin, context] of taskAwarePlugins) {
              plugin.endTask?.(context);
            }
          },
        },
      ),
    );
  }

  public ensureTask<R>(callback: () => R): R {
    return this.taskContextStore.getStore() ? callback() : this.runTask(callback);
  }

  public getTaskId(): string | undefined {
    const task = this.taskContextStore.getStore();
    return task?.id;
  }

  public getPluginContext<ID extends PluginId<Plugins>>(
    plugin: ID,
  ): TaskContextForPlugin<Plugins, ID> | undefined {
    return this.taskContextStore.getStore()?.getPluginContext(plugin) as
      | TaskContextForPlugin<Plugins, ID>
      | undefined;
  }

  public trace(data: Record<string, any> | Error): void;
  public trace(message: string, data?: Record<string, any>): void;
  public trace(message: string, error: Error, data?: Record<string, any>): void;
  public trace(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.TRACE, message, dataOrError, maybeData);
  }

  public debug(data: Record<string, any> | Error): void;
  public debug(message: string, data?: Record<string, any>): void;
  public debug(message: string, error: Error, data?: Record<string, any>): void;
  public debug(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.DEBUG, message, dataOrError, maybeData);
  }

  public info(data: Record<string, any> | Error): void;
  public info(message: string, data?: Record<string, any>): void;
  public info(message: string, error: Error, data?: Record<string, any>): void;
  public info(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.INFO, message, dataOrError, maybeData);
  }

  public warning(data: Record<string, any> | Error): void;
  public warning(message: string, data?: Record<string, any>): void;
  public warning(message: string, error: Error, data?: Record<string, any>): void;
  public warning(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.WARNING, message, dataOrError, maybeData);
  }

  public error(data: Record<string, any> | Error): void;
  public error(message: string, data?: Record<string, any>): void;
  public error(message: string, error: Error, data?: Record<string, any>): void;
  public error(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.ERROR, message, dataOrError, maybeData);
  }

  public fatal(data: Record<string, any> | Error): void;
  public fatal(message: string, data?: Record<string, any>): void;
  public fatal(message: string, error: Error, data?: Record<string, any>): void;
  public fatal(message: any, dataOrError?: any, maybeData?: any): void {
    return this.log(LogLevel.FATAL, message, dataOrError, maybeData);
  }

  public log(level: number, data: Record<string, any> | Error): void;
  public log(level: number, message: string, data?: Record<string, any>): void;
  public log(level: number, message: string, error: Error, data?: Record<string, any>): void;
  public log(level: number, messageOrDataOrError: any, dataOrError?: any, maybeData?: any): void {
    const [message, error, data] =
      typeof messageOrDataOrError === 'string'
        ? isPlainObject(dataOrError)
          ? [messageOrDataOrError, undefined, dataOrError]
          : [messageOrDataOrError, dataOrError, maybeData]
        : isPlainObject(messageOrDataOrError)
          ? [undefined, undefined, messageOrDataOrError]
          : [undefined, messageOrDataOrError, undefined];

    void this.add('generic', level, {
      message,
      data,
      error,
    });
  }

  public async add<T extends EntryType>(type: T, level: number, data: EntryData<T>): Promise<void> {
    const handlers = new Set(this.pluginManager.find(isHandlerPlugin));
    await this.doAdd(type, level, data, handlers);
  }

  private async doAdd<T extends EntryType>(
    type: T,
    level: number,
    data: EntryData<T>,
    handlers: Set<HandlerPlugin>,
  ): Promise<void> {
    const entry = {
      type,
      ts: new Date(),
      level,
      data,
    };

    await Promise.all(
      map(handlers, async (handler) => {
        try {
          await handler.log(entry);
        } catch (error: any) {
          const remaining = new Set(handlers);
          remaining.delete(handler);

          if (remaining.size) {
            await this.doAdd('generic', LogLevel.INTERNAL, { error }, remaining);
          }
        }
      }),
    );
  }

  public hasPlugin(id: PluginId<Plugins>): boolean {
    return this.pluginManager.has(id);
  }

  public getPlugin<ID extends PluginId<Plugins>>(id: ID, need?: true): GetPlugin<Plugins, ID>;
  public getPlugin<ID extends PluginId<Plugins>>(
    id: ID,
    need: false,
  ): GetPlugin<Plugins, ID> | undefined;
  public getPlugin<ID extends PluginId<Plugins>>(
    id: ID,
    need: boolean = true,
  ): GetPlugin<Plugins, ID> | undefined {
    return this.pluginManager.get(id, need as false) as GetPlugin<Plugins, ID> | undefined;
  }
}
