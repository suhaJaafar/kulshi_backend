import { IsInt, IsNotEmpty, IsUUID } from "class-validator";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";

export class CreateShopDto extends PickType(Shop, [
  "name",
  "bio",
  "description",
]) {
  @IsUUID("all")
  @ApiProperty({ format: "uuid" })
  userId: string;

  @IsNotEmpty()
  @IsInt({ each: true })
  @ApiProperty({ type: "integer", isArray: true })
  categoriesIds: number[];
}

export class ShopFavoriteDto {
  @IsNotEmpty()
  @IsUUID("all")
  @ApiProperty({ format: "uuid" })
  shopId: string;
}
