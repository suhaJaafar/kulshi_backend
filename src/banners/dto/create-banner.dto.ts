import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Banner } from "@app/entities/banner.entity";

export class CreateBannerDto extends OmitType(Banner, [
  "id",
  "cover",
  "createdAt",
  "updatedAt",
]) {
  @ApiProperty({
    type: "string",
    format: "binary",
    required: true,
  })
  file: Express.Multer.File;
}
