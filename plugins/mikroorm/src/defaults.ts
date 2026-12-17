import { LogLevel } from '@debugr/core';
import type {
  MikroORMLevelMap,
  MikroORMLogLevel,
  MikroORMLogNamespace,
  MikroORMNamespaceMap,
} from './types';

export const defaultLevelMap: MikroORMLevelMap = {
  info: LogLevel.INFO,
  warning: LogLevel.WARNING,
  error: LogLevel.ERROR,
};

const namespaceList: MikroORMLogNamespace[] = [
  'discovery',
  'info',
  'query',
  'query-params',
  'schema',
  'deprecated',
];

export function namespaceMapWithDefaults(
  namespaces: Partial<
    Record<MikroORMLogNamespace, Partial<Record<MikroORMLogLevel, number | false>> | false>
  >,
): MikroORMNamespaceMap {
  return Object.fromEntries(
    namespaceList.map((ns) => {
      const map = namespaces[ns];
      return map === false ? [ns, false] : [ns, { ...defaultLevelMap, ...map }];
    }),
  );
}
