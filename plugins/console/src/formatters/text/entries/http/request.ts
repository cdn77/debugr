import type { HttpRequestEntryData } from '@debugr/http-common';
import type { ConsoleStyle } from '../../types';
import { AbstractHttpConsoleFormatter } from './abstract';

export class HttpRequestConsoleFormatter extends AbstractHttpConsoleFormatter<'http.request'> {
  public readonly id = 'debugr-console-formatter-http-request';
  public readonly entryType = 'http.request';

  public format(data: HttpRequestEntryData, style: ConsoleStyle): string {
    return this.formatParts(
      `${data.method.toUpperCase()} ${decodeURIComponent(data.uri)}`,
      this.formatCommonParts(style, data),
      data.ip && style.dim(`Client IP: ${data.ip}`),
    );
  }
}
