import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

const isDevelopment = process.env.NODE_ENV === "development";

@Injectable()
export class AppLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(request: Request, response: Response, next: NextFunction): void {
    const { method, originalUrl, path } = request;
    const url = originalUrl ?? path;
    const userAgent = request.get("user-agent") || "";

    // Extract response body
    const oldJson = response.json;
    let responseBody: any;
    response.json = (body) => {
      response.locals.body = body;
      responseBody = body;
      return oldJson.call(response, body);
    };

    // Ignore /health requests
    if (url.includes("/health")) {
      next();
      return;
    }

    response.on("finish", () => {
      const { statusCode } = response;
      const responseTime = response.get("X-Response-Time");

      const output: any = {
        level: "info",
        method,
        url,
        statusCode,
        userAgent,
        responseTime,
      };

      // Report event on respective channel
      if (statusCode < 400) {
        this.logger.log(output);
      } else {
        const reqReport = this.bodyReport(request.body);
        const resReport = this.bodyReport(responseBody);
        const filesReport = this.filesReport(request);
        if (reqReport) output.requestBody = reqReport;
        if (resReport) output.responseBody = resReport;
        if (filesReport) output.filesReport = filesReport;
        output.level = "error";
        this.logger.error(output);
      }
    });

    next();
  }

  /**
   * Sanitize body to avoid logging sensitive information
   */
  private bodyReport(body: any): object | undefined {
    const sensitiveKeys = ["password", "token", "accessToken", "refreshToken"];

    const output: any = {};
    for (const key in body) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        if (sensitiveKeys.includes(key)) {
          output[key] = "****";
        } else {
          output[key] = body[key];
        }
      }
    }

    if (Object.keys(output).length === 0) return;
    return output;
  }

  private filesReport(request: Request): object | undefined {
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
    return output;
  }
}
