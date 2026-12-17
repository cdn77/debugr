import type { Logger } from './logger';
import type { PluginManager } from './pluginManager';

export enum LogLevel {
  INTERNAL = -1,
  ALL = 0,
  TRACE = 10,
  DEBUG = 20,
  INFO = 30,
  WARNING = 40,
  ERROR = 50,
  FATAL = 60,
}

export interface EntryTypes {
  generic: GenericEntryData;
}

export type EntryType = string & keyof EntryTypes;
export type EntryData<T extends EntryType> = EntryTypes[T];

export type LogEntry<T extends EntryType = EntryType> = {
  type: T;
  ts: Date;
  level: number;
  data: EntryData<T>;
};

export type GenericEntryData = {
  message?: string;
  error?: Error;
  data?: Record<string, any>;
};

export type GenericLogEntry = LogEntry<'generic'>;

export function toGeneric(entry: LogEntry): GenericLogEntry {
  if (entry.type === 'generic') {
    return entry;
  }

  return {
    type: 'generic',
    ts: entry.ts,
    level: entry.level,
    data: {
      data: {
        type: entry.type,
        data: entry.data,
      },
    },
  };
}

export enum PluginKind {
  Collector = 'collector',
  Formatter = 'formatter',
  Handler = 'handler',
}

export interface Plugin {
  readonly id: string;
  readonly kind: PluginKind;
}

export type Async<T> = Promise<T> | T;
export type Falsy = undefined | null | false | 0 | '';

export type PluginInitializer<T extends Plugin = Plugin> = {
  (logger: Logger, pluginManager: PluginManager): T | Falsy;
};

export type AsyncPluginInitializer<T extends Plugin = Plugin> = {
  (logger: Logger, pluginManager: PluginManager): Async<T | Falsy>;
};

export type PluginList<Plugins extends Plugin[]> = {
  [K in keyof Plugins]: PluginInitializer<Plugins[K]> | Plugins[K] | Falsy;
};

export type AsyncPluginList<Plugins extends Plugin[]> = {
  [K in keyof Plugins]: Async<AsyncPluginInitializer<Plugins[K]> | Plugins[K] | Falsy>;
};

export type PluginFactory<T extends Plugin = Plugin> = {
  (...args: any): PluginInitializer<T> | T | Falsy;
};

export type AsyncPluginFactory<T extends Plugin = Plugin> = {
  (...args: any): Async<AsyncPluginInitializer<T> | T | Falsy>;
};

export type PluginTypeGuard<T extends Plugin> = {
  (plugin: Plugin): plugin is T;
};

export interface CollectorPlugin extends Plugin {
  readonly kind: PluginKind.Collector;
  readonly entryTypes: readonly [...EntryType[]];
}

export function isCollectorPlugin(plugin: Plugin): plugin is CollectorPlugin {
  return plugin.kind === PluginKind.Collector;
}

export interface FormatterPlugin<T extends EntryType = EntryType> extends Plugin {
  readonly kind: PluginKind.Formatter;
  readonly entryType: T;
  readonly targetHandler: string;
}

export function isFormatterPlugin(plugin: Plugin): plugin is FormatterPlugin {
  return plugin.kind === PluginKind.Formatter;
}

export type FormatterPluginTypeGuard<TFormatter extends FormatterPlugin> =
  PluginTypeGuard<TFormatter>;

export interface HandlerPlugin extends Plugin {
  readonly kind: PluginKind.Handler;
  log(entry: LogEntry): Promise<void> | void;
}

export function isHandlerPlugin(plugin: Plugin): plugin is HandlerPlugin {
  return plugin.kind === PluginKind.Handler;
}

export type InitialPluginTaskContext<TData extends Record<string, any> = Record<string, any>> = {
  id: string;
  path: number[];
  fullId: string;
  parent?: PluginTaskContext<TData>;
};

export type PluginTaskContext<TData extends Record<string, any> = Record<string, any>> =
  InitialPluginTaskContext<TData> & {
    data: TData;
  };

export interface TaskAwarePlugin<TData extends Record<string, any>> extends Plugin {
  beginTask(context: InitialPluginTaskContext<TData>): TData;
  endTask?(context: PluginTaskContext<TData>): void;
}

export function isTaskAwarePlugin(plugin: Plugin): plugin is TaskAwarePlugin<any> {
  return 'beginTask' in plugin && typeof plugin.beginTask === 'function';
}

export type PluginId<Plugins extends Plugin[]> = Plugins[number]['id'];

export type GetPlugin<Plugins extends Plugin[], ID extends PluginId<Plugins>> = Plugins[keyof {
  [K in keyof Plugins as Plugins[K] extends { id: ID } ? K : never]: Plugins[K];
}];

export type TaskContextForPlugin<Plugins extends Plugin[], ID extends PluginId<Plugins>> =
  GetPlugin<Plugins, ID> extends TaskAwarePlugin<infer TData>
    ? PluginTaskContext<TData>
    : PluginTaskContext;
