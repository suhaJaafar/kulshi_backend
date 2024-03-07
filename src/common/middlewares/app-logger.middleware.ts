import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

@Injectable()
export class AppLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(request: Request, response: Response, next: NextFunction): void {
    const { method, originalUrl, path, body } = request;
    const url = originalUrl ?? path;
    const userAgent = request.get("user-agent") || "";

    response.on("close", () => {
      const { statusCode } = response;
      let stringBody = JSON.stringify(body);
      if (stringBody === "{}" || stringBody === "[]") {
        stringBody = "";
      }

      // Prepare output
      const output = [
        `${method} ${url} ${statusCode}`,
        `User Agent: ${userAgent}`,
        stringBody ? `Body: ${stringBody}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      // Report event on respective channel
      if (statusCode < 400) {
        this.logger.log(output);
      } else {
        const report = [
          output,
          this.bodyReport(request),
          this.filesReport(request),
        ]
          .filter(Boolean)
          .join(" | ");
        this.logger.error(report);
      }
    });

    next();
  }

  /**
   * Sanitize body to avoid logging sensitive information
   */
  private bodyReport(request: Request): string | undefined {
    const sensitiveKeys = ["password", "token", "accessToken", "refreshToken"];

    const output: any = {};
    for (const key in request.body) {
      if (Object.prototype.hasOwnProperty.call(request.body, key)) {
        if (sensitiveKeys.includes(key)) {
          output[key] = "****";
        } else {
          output[key] = request.body[key];
        }
      }
    }

    if (Object.keys(output).length === 0) return;
    return JSON.stringify(output);
  }

  private filesReport(request: Request): string | undefined {
    console.debug(request);
    const output: any = {};
    if (request.file) {
      output.file = {
        mimetype: request.file.mimetype,
        size: request.file.size,
        fileName: request.file.originalname,
      };
    }
    if (request.files?.length) {
      output.files = (request.files as Express.Multer.File[]).map((file) => ({
        mimetype: file.mimetype,
        size: file.size,
        fileName: file.originalname,
      }));
    }
    if (Object.keys(output).length === 0) return;
    return JSON.stringify(output);
  }
}
