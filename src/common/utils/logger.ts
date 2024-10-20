import { utilities, WinstonModule } from "nest-winston";
import * as winston from "winston";

const isDevelopment = process.env.NODE_ENV === "development";

export const AppLogger = WinstonModule.createLogger({
  levels: winston.config.npm.levels,
  exitOnError: false,
  transports: [
    new winston.transports.Console({
      level: isDevelopment ? "debug" : "http",
      format: winston.format.combine(
        winston.format(({ level, message, context, ...rest }) => {
          const isHttp =
            typeof context === "string" && context.toLowerCase() === "http";
          return {
            ...rest,
            level: level.toUpperCase(),
            context: context,
            message:
              message ??
              (isHttp
                ? `${context} ${rest.method} ${rest.url} ${rest.statusCode}`
                : context),
          };
        })(),
        isDevelopment
          ? utilities.format.nestLike("Kulshi")
          : winston.format.simple(),
      ),
    }),
  ],
});
