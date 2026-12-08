import type { LoggerNamespace } from '@mikro-orm/core';

export type MikroORMLogNamespace = LoggerNamespace;
export type MikroORMLogLevel = 'info' | 'warning' | 'error';

export type MikroORMNamespaceMap = {
  [namespace in MikroORMLogNamespace]: number | false;
};

export type MikroORMLevelMap = {
  [level in MikroORMLogLevel]: number;
};

export type MikroORMPluginOptions = {
  namespaces?: Partial<MikroORMNamespaceMap>;
  levels?: Partial<MikroORMLevelMap>;
};
