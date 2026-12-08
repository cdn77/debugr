import { PluginKind } from '@debugr/core';
import {
  type HttpResponseData,
  type HttpResponseMapping,
  httpResponseMapping,
} from '@debugr/elastic-common';
import type { HttpResponseEntryData } from '@debugr/http-common';
import type { ElasticTransformerPlugin } from './types';

export class HttpResponseElasticTransformer implements ElasticTransformerPlugin<
  'http.response',
  HttpResponseMapping
> {
  readonly id = 'debugr-elastic-transformer-http-response';
  readonly kind = PluginKind.Formatter;
  readonly targetHandler = 'elastic';
  readonly entryType = 'http.response';

  transform({ status, headers }: HttpResponseEntryData): HttpResponseData {
    return { status, headers };
  }

  getMapping(): HttpResponseMapping {
    return httpResponseMapping;
  }
}
