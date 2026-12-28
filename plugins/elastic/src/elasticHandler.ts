import type {
  EntryType,
  HandlerPlugin,
  LogEntry,
  Logger,
  PluginManager,
  PluginTaskContext,
  TaskAwarePlugin,
} from '@debugr/core';
import { PluginKind, toGeneric } from '@debugr/core';
import type { GenericMapping, ElasticMapping, ElasticData } from '@debugr/elastic-common';
import { Client as ElasticClient } from '@elastic/elasticsearch';
import { defaultTransformerMap, createDefaultIndexFormatter } from './defaults';
import { ElasticIndex } from './elasticIndex';
import { GenericElasticTransformer, isElasticTransformer } from './transformers';
import type {
  ElasticContext,
  ElasticHandlerOptions,
  ElasticHandlerOptionsWithContext,
  IndexFormatterFn,
} from './types';
import { lazy, proxyFromParent, semver, type SemVer } from './utils';

export class ElasticHandler<ContextMapping extends ElasticMapping>
  implements HandlerPlugin, TaskAwarePlugin<ElasticData<ContextMapping>>
{
  readonly id = 'elastic';
  readonly kind = PluginKind.Handler;

  private readonly client: ElasticClient;
  private readonly version: PromiseLike<SemVer>;
  private readonly formatIndex: IndexFormatterFn;
  private readonly genericIndex: ElasticIndex<ContextMapping, GenericMapping, 'generic'>;
  private readonly indices: Map<EntryType, ElasticIndex<ContextMapping>> = new Map();
  private readonly context?: ElasticContext<ContextMapping>;

  constructor(
    private readonly logger: Logger,
    private readonly pluginManager: PluginManager,
    {
      index,
      context,
      ...options
    }: ElasticHandlerOptions | ElasticHandlerOptionsWithContext<ContextMapping>,
  ) {
    this.client = new ElasticClient(options);
    this.version = lazy(this.getClusterVersion);
    this.formatIndex = typeof index === 'string' ? createDefaultIndexFormatter(index) : index;
    this.genericIndex = new ElasticIndex(
      this.client,
      this.version,
      new GenericElasticTransformer(),
      () => this.formatIndex('generic'),
      context?.mapping ?? ({} as ContextMapping),
    );
    this.context = context;
  }

  beginTask(
    context: Omit<PluginTaskContext<ElasticData<ContextMapping>>, 'data'>,
  ): ElasticData<ContextMapping> {
    return proxyFromParent(context.parent?.data ?? this.context?.defaults ?? {});
  }

  public async log(entry: LogEntry): Promise<void> {
    const index = this.getIndex(entry.type);

    if (index) {
      await index.put(entry, ...this.getTaskContext());
    } else {
      await this.genericIndex.put(toGeneric(entry), ...this.getTaskContext());
    }
  }

  public updateContext(data: ElasticData<ContextMapping>): void {
    const context = this.logger.getPluginContext(this.id);

    if (context) {
      Object.assign(context.data, data);
    }
  }

  private getIndex<T extends EntryType>(type: T): ElasticIndex<ContextMapping, any, T> | undefined {
    let index = this.indices.get(type);

    if (index) {
      return index;
    }

    let transformer = this.pluginManager
      .find(isElasticTransformer)
      .find((p) => p.entryType === type);

    if (!transformer) {
      const factory = defaultTransformerMap[type];

      if (!factory) {
        return undefined;
      }

      transformer = factory();
      this.pluginManager.register(transformer);
    }

    index = new ElasticIndex(
      this.client,
      this.version,
      transformer,
      () => this.formatIndex(type),
      this.context?.mapping ?? ({} as ContextMapping),
    );

    this.indices.set(type, index);
    return index;
  }

  private getTaskContext(): [
    task?: string,
    subtask?: number[],
    context?: ElasticData<ContextMapping>,
  ] {
    const task = this.logger.getPluginContext(this.id);

    if (!task) {
      return [undefined, undefined, this.context?.defaults];
    }

    return [task.id, task.path, this.context && task.data];
  }

  private readonly getClusterVersion = async (): Promise<SemVer> => {
    const info = await this.client.info();
    return semver(info.version.number);
  };
}
