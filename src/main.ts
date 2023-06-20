import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { setupSwagger } from './utils/setup-swagger.util';
import * as cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { BannerStatusJob } from './banners/banner-status.job';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const bannerStatusJob = app.get(BannerStatusJob); // Get the BannerStatusJob instance

  bannerStatusJob.start();

  app.use(cookieParser(process.env.JWT_SECRET));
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
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );

  setupSwagger(app);

  await app.listen(process.env.PORT || 8080);
}

bootstrap().catch(console.error);
