import { Module } from "@nestjs/common";
import { ImagesService } from "./images.service";
import { ImagesController } from "./images.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { KulImage } from "./entities/kul-image.entity";
import { CloudinaryModule } from "../external-vendors/cloudinary/cloudinary.module";

@Module({
  imports: [TypeOrmModule.forFeature([KulImage]), CloudinaryModule],
  controllers: [ImagesController],
  providers: [ImagesService],
  exports: [ImagesService],
})
export class ImagesModule {}
