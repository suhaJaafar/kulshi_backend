import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { findManyDto } from "../../common/dto/find-many.dto";
import { KulImage } from "../entities/kul-image.entity";
import { ImageOwnerType } from "../enums";

const OrderProps: Array<keyof KulImage> = [
  "id",
  "alt",
  "publicId",
  "url",
  "createdAt",
  "updatedAt",
];

export class FindImagesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof KulImage;

  @IsOptional()
  @IsEnum(ImageOwnerType)
  @ApiProperty({ required: false, enum: ImageOwnerType })
  ownerType?: ImageOwnerType;
}

export class FindManyImagesDto extends findManyDto<KulImage>(KulImage) {}
