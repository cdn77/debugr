import { PluginKind } from '@debugr/core';
import {
  type HttpRequestData,
  type HttpRequestMapping,
  httpRequestMapping,
} from '@debugr/elastic-common';
import type { HttpRequestEntryData } from '@debugr/http-common';
import type { ElasticTransformerPlugin } from './types';

export class HttpRequestElasticTransformer implements ElasticTransformerPlugin<
  'http.request',
  HttpRequestMapping
> {
  readonly id = 'debugr-elastic-transformer-http-request';
  readonly kind = PluginKind.Formatter;
  readonly targetHandler = 'elastic';
  readonly entryType = 'http.request';

  transform({ method, uri, headers, ip }: HttpRequestEntryData): HttpRequestData {
    return { method, uri, headers, ip };
  }

  getMapping(): HttpRequestMapping {
    return httpRequestMapping;
  }
}
