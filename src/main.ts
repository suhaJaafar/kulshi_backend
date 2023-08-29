import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { setupSwagger } from './utils/setup-swagger.util';
import * as cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  app.use(cookieParser(config.getOrThrow('JWT_SECRET')));
  app.enableCors({
    // origin: [
    //   process.env.PLATFORM_ADMIN_PANEL,
    //   process.env.PLATFORM_BACKEND,
    //   process.env.PLATFORM_FRONTEND,
    // ].filter(Boolean) as string[],
    origin: true,
    credentials: true,
  });

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');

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
