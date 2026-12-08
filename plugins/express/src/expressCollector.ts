import type { CollectorPlugin, Logger } from '@debugr/core';
import { PluginKind } from '@debugr/core';
import type { ErrorRequestHandler, Handler, Request, Response } from 'express';
import type { NormalizedOptions } from './types';

export class ExpressCollector implements CollectorPlugin {
  public readonly id = 'express';
  public readonly kind = PluginKind.Collector;
  public readonly entryTypes = ['http.request' as const, 'http.response' as const];

  public constructor(
    private readonly logger: Logger,
    private readonly options: NormalizedOptions,
  ) {}

  public createRequestHandler(): Handler {
    return (req, res, next) =>
      this.logger.runTask(
        async () =>
          new Promise<void>((resolve) => {
            this.logHttpRequest(req);
            this.logHttpResponse(res, resolve);
            next();
          }),
      );
  }

  public createErrorHandler(): ErrorRequestHandler {
    return (err, req, res, next) => {
      this.logger.log(this.options.uncaughtLevel, err);
      next(err);
    };
  }

  private logHttpRequest(request: Request): void {
    void this.logger.add('http.request', this.options.level, {
      method: request.method,
      uri: request.originalUrl,
      headers: this.options.request.filterHeaders(request.headers),
      ip: request.ip,
    });
  }

  private logHttpResponse(response: Response, done: () => void): void {
    response.once('finish', () => {
      const level =
        response.statusCode >= (this.options.e4xx ? 400 : 500)
          ? this.options.errorLevel
          : this.options.level;

      void this.logger.add('http.response', level, {
        status: response.statusCode,
        headers: this.options.response.filterHeaders(response.getHeaders()),
      });

      done();
    });
  }
}
