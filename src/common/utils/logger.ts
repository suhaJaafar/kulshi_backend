import { utilities, WinstonModule } from "nest-winston";
import * as winston from "winston";

const isDevelopment = process.env.NODE_ENV === "development";

export const AppLogger = WinstonModule.createLogger({
  levels: winston.config.npm.levels,
  transports: [
    new winston.transports.Console({
      level: isDevelopment ? "debug" : "http",
      format: winston.format.combine(
        winston.format((info) => {
          const hasNoStack = !info.stack;
          const hasEmptyStack =
            Array.isArray(info.stack) && !info.stack.filter(Boolean).length;
          if (hasNoStack || hasEmptyStack) {
            delete info.stack;
          }
          if (isDevelopment) {
            const { level, context, ...rest } = info;
            const isHttp = context === "HTTP";
            let output = isHttp
              ? `${rest.method} ${rest.url} ${rest.statusCode} | User Agent: ${rest.userAgent}`
              : info.message;
            if (isHttp) {
              if (rest.requestBody) {
                output += ` | Request Body: ${JSON.stringify(rest.requestBody)}`;
              }
              if (rest.responseBody) {
                output += ` | Response Body: ${JSON.stringify(rest.responseBody)}`;
              }
              if (rest.filesReport) {
                output += ` | Files: ${JSON.stringify(rest.filesReport)}`;
              }
            }
            info = {
              level,
              context,
              message: output,
            };
          }
          return info;
        })(),
        winston.format.timestamp(),
        isDevelopment
          ? utilities.format.nestLike("Kulshi")
          : winston.format.combine(
              winston.format.json(),
              winston.format.printf(JSON.stringify),
            ),
      ),
    }),
  ],
});
