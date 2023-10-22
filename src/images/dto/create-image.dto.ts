import { ApiProperty, PickType } from "@nestjs/swagger";
import { Express } from "express";
import { KulImage } from "@app/entities/kul-image.entity";

export class CreateImageDto extends PickType(KulImage, [
  "alt",
  "keywords",
  "ownerType",
]) {
  @ApiProperty({
    type: "string",
    format: "binary",
    description: "File to upload",
  })
  file: Express.Multer.File;
}
