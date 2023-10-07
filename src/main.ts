import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { setupSwagger } from './utils/setup-swagger.util';
import * as cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import * as session from 'express-session';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import * as configureMemoryStore from 'memorystore';
import * as fs from 'fs';

const MemoryStore = configureMemoryStore(session);

const isDevelopment = process.env.NODE_ENV === 'development';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    httpsOptions: isDevelopment
      ? {
          cert: fs.readFileSync('./certs/local-cert.pem'),
          key: fs.readFileSync('./certs/local-key.pem'),
        }
      : undefined,
  });
  const config = app.get(ConfigService);
  app.use(cookieParser(config.getOrThrow('JWT_SECRET')));
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  app.use(
    session({
      secret: config.getOrThrow('SESSION_SECRET'),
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
    }),
  );

  setupSwagger(app);

  await app.listen(config.get('PORT') || 8080);
}

bootstrap().catch(console.error);
