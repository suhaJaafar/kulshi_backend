import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Banner } from "./entities/banner.entity";
import { KulImage } from "../images/entities/kul-image.entity";
import { BannersController } from "./banners.controller";
import { BannersService } from "./banners.service";
import { CloudinaryModule } from "../external-vendors/cloudinary/cloudinary.module";
import { DbTransactionService } from "../common/services/db-transaction";
import { ImagesModule } from "../images/images.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Banner, KulImage]),
    CloudinaryModule,
    ImagesModule,
  ],
  controllers: [BannersController],
  providers: [BannersService, DbTransactionService],
})
export class BannersModule {}
