import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ServicesService } from "@app/services/services.service";
import { Service } from "@app/entities/service.entity";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ImagesModule } from "../images/images.module";
import { UnitsModule } from "../units/units.module";
import { ShopsModule } from "../shops/shops.module";
import { IamModule } from "../iam/iam.module";
import { ServicesController } from "./controllers/services.controller";
import { ViewsModule } from "../views/views.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Service]),
    CloudinaryModule,
    ImagesModule,
    UnitsModule,
    ShopsModule,
    IamModule,
    ViewsModule,
  ],
  controllers: [ServicesController],
  providers: [ServicesService, DbTransactionService],
  exports: [ServicesService],
})
export class ServicesModule {}
