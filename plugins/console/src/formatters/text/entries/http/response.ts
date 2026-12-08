import type { HttpResponseEntryData } from '@debugr/http-common';
import { getHttpStatusMessage } from '@debugr/http-common';
import type { ConsoleStyle } from '../../types';
import { AbstractHttpConsoleFormatter } from './abstract';

export class HttpResponseConsoleFormatter extends AbstractHttpConsoleFormatter<'http.response'> {
  public readonly id = 'debugr-console-formatter-http-response';
  public readonly entryType = 'http.response';

  public format(data: HttpResponseEntryData, style: ConsoleStyle): string {
    return this.formatParts(
      `HTTP ${data.status} ${getHttpStatusMessage(data.status)}`,
      this.formatCommonParts(style, data),
    );
  }
}
