import type { CollectorPlugin, Logger } from '@debugr/core';
import { LogLevel, PluginKind } from '@debugr/core';
import type {
  LogContext,
  Logger as MikroORMLoggerInterface,
  LoggerNamespace,
} from '@mikro-orm/core';
import type { MikroORMLevelMap, MikroORMNamespaceMap } from './types';

import '@debugr/sql-common';

export class MikroORMCollector implements CollectorPlugin, MikroORMLoggerInterface {
  public readonly id = 'mikroorm';
  public readonly kind = PluginKind.Collector;
  public readonly entryTypes = ['sql.query' as const];

  public constructor(
    private readonly logger: Logger,
    private readonly namespaceMap: MikroORMNamespaceMap,
    private readonly levelMap: MikroORMLevelMap,
  ) {}

  public isEnabled(): boolean {
    return true;
  }

  public log(namespace: LoggerNamespace, message: string, context?: LogContext): void {
    const level = this.namespaceMap[namespace];

    if (level !== false) {
      this.logger.log(level, message, context);
    }
  }

  public warn(namespace: LoggerNamespace, message: string, context?: LogContext): void {
    this.logger.log(LogLevel.WARNING, message, context);
  }

  public error(namespace: LoggerNamespace, message: string, context?: LogContext): void {
    this.logger.log(LogLevel.ERROR, message, context);
  }

  public logQuery(context: LogContext): void {
    if (!context.query) {
      return;
    }

    void this.logger.add('sql.query', this.levelMap[context.level ?? 'info'], {
      query: context.query,
      parameters: context.params,
      time: context.took,
      affectedRows: context.affected,
      rows: context.results,
    });
  }

  public setDebugMode(): void {
    /* noop */
  }
}
