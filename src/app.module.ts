import {
  mailConfigFactory,
  typeORMFactory,
  validationSchema,
} from "@app/configs";
import { AppLoggerMiddleware } from "@app/middlewares";
import { AdminService } from "@app/services/admin.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { AlgoliaModule } from "@app/vendors/algolia/algolia.module";
import { CloudinaryModule } from "@app/vendors/cloudinary/cloudinary.module";
import { GoogleModule } from "@app/vendors/google/google.module";
import { RedisModule } from "@app/vendors/redis/redis.module";
import { TwilioModule } from "@app/vendors/twilio/twilio.module";
import { MailerModule } from "@nestjs-modules/mailer";
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountsModule } from "./accounts/accounts.module";
import { GoogleAccountsModule } from "./accounts/google-accounts.module";
import { AdminModule } from "./admin/admin.module";
import { AdminController } from "./admin/controllers/admin.controller";
import { AppController } from "./app.controller";
import { ArchivesModule } from "./archives/archives.module";
import { BannersModule } from "./banners/banners.module";
import { BundlesModule } from "./bundles/bundles.module";
import { CategoriesModule } from "./categories/categories.module";
import { EventsModule } from "./events/events.module";
import { FaqModule } from "./faq/faq.module";
import { GeolocationModule } from "./geolocation/geolocation.module";
import { HealthModule } from "./health/health.module";
import { IamModule } from "./iam/iam.module";
import { ImagesModule } from "./images/images.module";
import { MessagingModule } from "./messaging/messaging.module";
import { OpeningHoursModule } from "./opening-hours/opening-hours.module";
import { OrdersModule } from "./orders/orders.module";
import { PhoneNumbersModule } from "./phone-numbers/phone-numbers.module";
import { SearchController } from "./search/controllers/search.controller";
import { SearchModule } from "./search/search.module";
import { SeederModule } from "./seeder/seeder.module";
import { ServicesModule } from "./services/services.module";
import { ShopRequestsModule } from "./shop-requests/shop-requests.module";
import { ShopsModule } from "./shops/shops.module";
import { SupportModule } from "./support/support.module";
import { UnitsModule } from "./units/units.module";
import { UsersModule } from "./users/users.module";
import { ViewsModule } from "./views/views.module";
import { NotificationsModule } from "./notifications/notifications.module";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    AccountsModule,
    AdminModule,
    AlgoliaModule,
    ArchivesModule,
    BannersModule,
    BundlesModule,
    CategoriesModule,
    CloudinaryModule,
    ConfigModule.forRoot({ validationSchema }),
    ScheduleModule.forRoot(),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: mailConfigFactory,
    }),
    FaqModule,
    GeolocationModule,
    GoogleAccountsModule,
    GoogleModule,
    HealthModule,
    IamModule,
    ImagesModule,
    OpeningHoursModule,
    PhoneNumbersModule,
    RedisModule,
    SearchModule,
    SeederModule,
    ServicesModule,
    ShopRequestsModule,
    ShopsModule,
    TwilioModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeORMFactory,
    }),
    UnitsModule,
    UsersModule,
    OrdersModule,
    AdminModule,
    ViewsModule,
    MessagingModule,
    SupportModule,
    EventsModule,
    NotificationsModule,
  ],
  controllers: [AdminController, AppController, SearchController],
  providers: [AdminService, DbTransactionService],
  exports: [RedisModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AppLoggerMiddleware).forRoutes("*");
  }
}
