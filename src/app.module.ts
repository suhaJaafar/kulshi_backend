import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validationSchema } from './environment.schema';
import { UsersModule } from './users/users.module';
import { ImagesModule } from './images/images.module';
import { AuthenticationController } from './iam/authentication/authentication.controller';
import { AuthenticationService } from './iam/authentication/authentication.service';
import { IamModule } from './iam/iam.module';

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          host: config.getOrThrow('DATABASE_HOST'),
          port: +config.getOrThrow('DATABASE_PORT'),
          username: config.getOrThrow('DATABASE_USER'),
          password: config.getOrThrow('DATABASE_PASSWORD'),
          database: config.getOrThrow('DATABASE_NAME'),
          synchronize: process.env.NODE_ENV === 'development',
          autoLoadEntities: true,
        };
      },
    }),
    IamModule,
    UsersModule,
    ImagesModule,
  ],
  controllers: [AppController, AuthenticationController],
  providers: [AppService, AuthenticationService],
})
export class AppModule {}
