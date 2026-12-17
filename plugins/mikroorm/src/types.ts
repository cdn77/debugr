import type { LoggerNamespace } from '@mikro-orm/core';

export type MikroORMLogNamespace = LoggerNamespace;
export type MikroORMLogLevel = 'info' | 'warning' | 'error';
export type MikroORMLevelMap = Record<MikroORMLogLevel, number>;
export type MikroORMNamespaceMap = Record<
  MikroORMLogNamespace,
  Record<MikroORMLogLevel, number | false> | false
>;

export type MikroORMPluginOptions = {
  namespaces?: Partial<
    Record<MikroORMLogNamespace, Partial<Record<MikroORMLogLevel, number | false>> | false>
  >;
  levels?: Partial<MikroORMLevelMap>;
};
