import type { HttpRequestEntryData, HttpResponseEntryData } from '@debugr/http-common';
import { formatHttpHeaders } from '@debugr/http-common';
import type { ConsoleStyle } from '../../types';
import { AbstractConsoleFormatter } from '../abstract';

export abstract class AbstractHttpConsoleFormatter<
  T extends 'http.request' | 'http.response',
> extends AbstractConsoleFormatter<T> {
  protected formatCommonParts(
    style: ConsoleStyle,
    data: HttpRequestEntryData | HttpResponseEntryData,
  ): string {
    return this.formatParts(data.headers && style.dim(formatHttpHeaders(data.headers)));
  }
}
