import type { CollectorPlugin, Logger } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import type {
  LogContext,
  Logger as MikroORMLoggerInterface,
  LoggerNamespace,
} from '@mikro-orm/core';
import type { MikroORMLevelMap, MikroORMLogLevel, MikroORMNamespaceMap } from './types';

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
    this.logMessage(namespace, 'info', message, context);
  }

  public warn(namespace: LoggerNamespace, message: string, context?: LogContext): void {
    this.logMessage(namespace, 'warning', message, context);
  }

  public error(namespace: LoggerNamespace, message: string, context?: LogContext): void {
    this.logMessage(namespace, 'error', message, context);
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

  private logMessage(
    namespace: LoggerNamespace,
    level: MikroORMLogLevel,
    message: string,
    context?: LogContext,
  ): void {
    const map = this.namespaceMap[namespace];
    const msgLevel = map !== false ? map[level] : false;

    if (msgLevel !== false) {
      this.logger.log(msgLevel, message, context);
    }
  }

  public setDebugMode(): void {
    /* noop */
  }
}
