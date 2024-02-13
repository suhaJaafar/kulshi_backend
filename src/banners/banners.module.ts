import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Banner } from "@app/entities/banner.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { BannersService } from "@app/services/banners.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { BannersController } from "./controllers/banners.controller";
import { ImagesModule } from "../images/images.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Banner, KulImage]),
    CloudinaryModule,
    ImagesModule,
  ],
  controllers: [BannersController],
  providers: [BannersService, DbTransactionService],
  exports: [BannersService],
})
export class BannersModule {}
