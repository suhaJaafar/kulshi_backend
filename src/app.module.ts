import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validationSchema } from './common/environment.schema';
import { UsersModule } from './users/users.module';
import { ImagesModule } from './images/images.module';
import { IamModule } from './iam/iam.module';
import { HealthModule } from './health/health.module';
import { GoogleAccountsModule } from './accounts/google-accounts/google-accounts.module';
import { PhoneAccountsModule } from './accounts/phone-accounts/phone-accounts.module';
import { AppController } from './app.controller';
import { DbTransactionService } from './common/services/db-transaction';
import { CategoriesModule } from './categories/categories.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { ShopsModule } from './shops/shops.module';
import { ServicesModule } from './services/services.module';
import { UnitsModule } from './units/units.module';
import { ArchivesModule } from './archives/archives.module';
import { BundlesModule } from './bundles/bundles.module';
import { BannersModule } from './banners/banners.module';
import { OpeningHoursModule } from './opening-hours/opening-hours.module';
import { PhoneNumbersModule } from './phone-numbers/phone-numbers.module';
import { FavoritesModule } from './favorites/favorites.module';
import { SeederModule } from './database/seeder/seeder.module';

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
    HealthModule,
    GoogleAccountsModule,
    PhoneAccountsModule,
    CategoriesModule,
    CloudinaryModule,
    ShopsModule,
    ServicesModule,
    UnitsModule,
    ArchivesModule,
    BundlesModule,
    BannersModule,
    PhoneNumbersModule,
    OpeningHoursModule,
    FavoritesModule,
    SeederModule,
  ],
  controllers: [AppController],
  providers: [DbTransactionService],
})
export class AppModule {}
