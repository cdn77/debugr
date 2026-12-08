import type { CollectorPlugin, Logger } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import type {
  HttpRequest,
  HttpResponse,
  ServerMiddlewareHandler,
  ServerMiddlewareNext,
} from 'insaner';
import type { HttpServer } from 'insaner';
import type { NormalizedOptions } from './types';

export class InsanerCollector implements CollectorPlugin {
  public readonly id = 'insaner';
  public readonly kind = PluginKind.Collector;
  public readonly entryTypes = ['http.request' as const, 'http.response' as const];

  public constructor(
    private readonly logger: Logger,
    private readonly options: NormalizedOptions,
  ) {}

  public install(server: HttpServer): void {
    server.registerMiddleware(this.createMiddleware());
    server.on('request', this.logRequest.bind(this));
    server.on('response', this.logResponse.bind(this));
    server.on('request-error', this.logError.bind(this));
  }

  private createMiddleware(): ServerMiddlewareHandler {
    return async (next: ServerMiddlewareNext) => {
      await this.logger.ensureTask(next);
    };
  }

  protected logRequest(request: HttpRequest): void {
    void this.logger.add('http.request', this.options.level, {
      method: request.method,
      uri: request.url.toString(),
      headers: this.options.request.filterHeaders(request.headers),
      ip: request.raw.socket.remoteAddress,
    });
  }

  protected logError(request: HttpRequest, error: Error): void {
    this.logger.log(this.options.uncaughtLevel, error);
  }

  protected logResponse(response: HttpResponse): void {
    const level =
      response.status >= (this.options.e4xx ? 400 : 500)
        ? this.options.errorLevel
        : this.options.level;

    void this.logger.add('http.response', level, {
      status: response.status,
      headers: this.options.response.filterHeaders(response.headers),
    });
  }
}
