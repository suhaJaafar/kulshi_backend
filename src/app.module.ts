import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { validationSchema } from "./common/environment.schema";
import { UsersModule } from "./users/users.module";
import { ImagesModule } from "./images/images.module";
import { IamModule } from "./iam/iam.module";
import { HealthModule } from "./health/health.module";
import { GoogleAccountsModule } from "./iam/accounts/google-accounts/google-accounts.module";
import { AppController } from "./app.controller";
import { DbTransactionService } from "./common/services/db-transaction";
import { ShopsModule } from "./shops/shops.module";
import { ServicesModule } from "./services/services.module";
import { UnitsModule } from "./units/units.module";
import { ArchivesModule } from "./archives/archives.module";
import { BundlesModule } from "./bundles/bundles.module";
import { BannersModule } from "./banners/banners.module";
import { OpeningHoursModule } from "./opening-hours/opening-hours.module";
import { PhoneNumbersModule } from "./phone-numbers/phone-numbers.module";
import { SeederModule } from "./database/seeder/seeder.module";
import { CategoriesModule } from "./categories/categories.module";
import { SearchController } from "./search/search.controller";
import { SearchModule } from "./search/search.module";
import { ShopSubscriber } from "./shops/subscribers/shops.subscriber";
import { ServiceSubscriber } from "./services/subscribers/services.subscriber";
import { BundleSubscriber } from "./bundles/subscribers/bundles.subscriber";
import { GeolocationModule } from "./geolocation/geolocation.module";
import { UserSubscriber } from "./users/subscribers/users.subscriber";
import { FaqModule } from "./faq/faq.module";
import { AppLoggerMiddleware } from "./middlewares/app-logger/app-logger.middleware";
import { ShopRequestsModule } from "./shop-request/shop-requests.module";
import { AdminController } from "./admin/controllers/admin.controller";
import { AdminService } from "./admin/admin.service";
import { AdminModule } from "./admin/admin.module";
import { RedisModule } from "./external-vendors/redis/redis.module";
import { TwilioModule } from "./external-vendors/twilio/twilio.module";
import { AlgoliaModule } from "./external-vendors/algolia/algolia.module";
import { CloudinaryModule } from "./external-vendors/cloudinary/cloudinary.module";
import { GoogleModule } from "./external-vendors/google/google.module";

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: "postgres",
          host: config.getOrThrow("DATABASE_HOST"),
          port: +config.getOrThrow("DATABASE_PORT"),
          username: config.getOrThrow("DATABASE_USER"),
          password: config.getOrThrow("DATABASE_PASSWORD"),
          database: config.getOrThrow("DATABASE_NAME"),
          synchronize: config.get("NODE_ENV") === "development",
          autoLoadEntities: true,
          subscribers: [__dirname + "/subscribers/*.subscriber{.ts,.js}"],
        };
      },
    }),
    IamModule,
    UsersModule,
    ImagesModule,
    HealthModule,
    GoogleAccountsModule,
    CloudinaryModule,
    ShopsModule,
    ServicesModule,
    UnitsModule,
    ArchivesModule,
    BundlesModule,
    BannersModule,
    PhoneNumbersModule,
    OpeningHoursModule,
    SeederModule,
    CategoriesModule,
    SearchModule,
    GeolocationModule,
    FaqModule,
    ShopRequestsModule,
    AdminModule,
    TwilioModule,
    AlgoliaModule,
    RedisModule,
    GoogleModule,
  ],
  controllers: [AppController, SearchController, AdminController],
  providers: [
    DbTransactionService,
    ShopSubscriber,
    UserSubscriber,
    ServiceSubscriber,
    BundleSubscriber,
    AdminService,
  ],
  exports: [RedisModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AppLoggerMiddleware).forRoutes("*");
  }
}
