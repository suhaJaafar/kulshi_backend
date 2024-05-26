import { ApiProperty } from "@nestjs/swagger";

export class ShopFavoriteStatusDto {
  @ApiProperty()
  isFavorite: boolean;
}
