import { NestFactory } from "@nestjs/core";
import {
  BadRequestException,
  ValidationPipe,
  VERSION_NEUTRAL,
  VersioningType,
} from "@nestjs/common";
import { AppModule } from "./app.module";
import { setupSwagger } from "./utils/setup-swagger.util";
import * as cookieParser from "cookie-parser";
import { NestExpressApplication } from "@nestjs/platform-express";
import { ConfigService } from "@nestjs/config";
import { join } from "path";
import * as session from "express-session";
import * as fs from "fs";
import * as basicAuth from "express-basic-auth";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import * as configureMemoryStore from "memorystore";

const MemoryStore = configureMemoryStore(session);

const isDevelopment = process.env.NODE_ENV === "development";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    httpsOptions: isDevelopment
      ? {
          cert: fs.readFileSync("./certs/localhost.crt"),
          key: fs.readFileSync("./certs/localhost.key"),
        }
      : undefined,
  });
  const config = app.get(ConfigService);
  app.use(cookieParser(config.getOrThrow("JWT_SECRET")));
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useStaticAssets(join(__dirname, "..", "public"));
  app.setBaseViewsDir(join(__dirname, "..", "views"));
  app.setViewEngine("hbs");
  app.use(
    session({
      secret: config.getOrThrow("SESSION_SECRET"),
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 86400000 },
      store: new MemoryStore({
        // Prune expired entries every 24h
        checkPeriod: 86400000,
      }),
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const enhancedErrors = errors.map((err) => {
          return {
            property: err.property,
            message: Object.values(err.constraints ?? {})[0],
            constraint: Object.keys(err.constraints ?? {})[0],
          };
        });
        return new BadRequestException(enhancedErrors, "VALIDATION_ERROR");
      },
    }),
  );

  app.use(
    "/swagger",
    basicAuth({
      challenge: true,
      users: {
        admin: process.env.SWAGGER_UI_PASSWORD ?? "admin",
      },
    }),
  );

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSION_NEUTRAL,
    prefix: "v",
  });

  setupSwagger(app);

  await app.listen(config.get("PORT") || 8080);
}

bootstrap().catch(console.error);
