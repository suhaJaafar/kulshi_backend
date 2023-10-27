import { ApiProperty, OmitType } from "@nestjs/swagger";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { IsNumber } from "class-validator";

export class CreateShopRequestDto extends OmitType(ShopRequest, [
  "id",
  "country",
  "user",
  "deletedAt",
  "createdAt",
  "updatedAt",
  "coordinates",
]) {
  @ApiProperty({ type: "decimal", example: 12.37287323 })
  @IsNumber()
  lat: number;

  @ApiProperty({ type: "decimal", example: 0.237848734 })
  @IsNumber()
  lng: number;
}
