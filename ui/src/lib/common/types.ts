export type LogEntry = {
  timestamp: Date;
  level: number;
  task?: string;
  subtask?: number[];
  type: string;
  data: Record<string, any>;
  context: Record<string, any>;
};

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

export type DeepPartial<T> = T extends Record<PropertyKey, unknown> | unknown[]
  ? {
      [K in keyof T]?: T[K] extends Record<PropertyKey, unknown> | unknown[]
        ? DeepPartial<T[K]>
        : T[K];
    }
  : T | undefined;
