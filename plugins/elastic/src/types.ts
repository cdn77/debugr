import type { ElasticData, ElasticMapping } from '@debugr/elastic-common';
import type { ClientOptions } from '@elastic/elasticsearch';

export type { ApiKeyAuth, BearerAuth, NodeOptions } from '@elastic/elasticsearch';

export type BasicAuth = {
  username: string;
  password: string;
};

export type ElasticHandlerOptions = ClientOptions & {
  index: IndexFormatterFn | string;
  context?: undefined;
};

export type ElasticHandlerOptionsWithContext<ContextMapping extends ElasticMapping> =
  ClientOptions & {
    index: IndexFormatterFn | string;
    context: ElasticContext<ContextMapping>;
  };

export type IndexFormatterFn = (entryType: string) => string;

export type ElasticContext<Mapping extends ElasticMapping> = {
  mapping: Mapping;
  defaults?: ElasticData<Mapping>;
};
