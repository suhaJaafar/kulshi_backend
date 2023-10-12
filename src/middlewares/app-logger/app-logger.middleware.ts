import { Injectable, Logger, NestMiddleware } from '@nestjs/common';

import { NextFunction, Request, Response } from 'express';

@Injectable()
export class AppLoggerMiddleware implements NestMiddleware {
  private logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const { method, originalUrl, path, body } = request;
    const url = originalUrl ?? path;
    const userAgent = request.get('user-agent') || '';

    response.on('close', () => {
      const { statusCode } = response;
      let stringBody = JSON.stringify(body);
      if (stringBody === '{}' || stringBody === '[]') {
        stringBody = '';
      }
      this.logger.log(
        [
          `${method} ${url} ${statusCode}`,
          `User Agent: ${userAgent}`,
          stringBody ? `Body: ${stringBody}` : '',
        ]
          .filter(Boolean)
          .join(' | '),
      );
    });

    next();
  }
}
