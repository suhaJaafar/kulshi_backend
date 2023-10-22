import { Module } from "@nestjs/common";
import { Cloudinary } from "./cloudinary";
import { CloudinaryService } from "./cloudinary.service";
import { ConfigService } from "@nestjs/config";

@Module({
  providers: [ConfigService, Cloudinary, CloudinaryService],
  exports: [CloudinaryService],
})
export class CloudinaryModule {}
