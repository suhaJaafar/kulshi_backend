import { ApiProperty, PickType } from "@nestjs/swagger";
import { KulImage } from "@app/entities/kul-image.entity";
import { FindOptionsSelect } from "typeorm";
import { Shop } from "@app/entities/shop.entity";

export class ShopImageDto extends PickType(KulImage, ["id", "url", "alt"]) {
  @ApiProperty({ nullable: true })
  isCover?: boolean;

  static get Select(): FindOptionsSelect<ShopImageDto> {
    return {
      id: true,
      url: true,
      alt: true,
    };
  }

  static fromEntity(entity: KulImage, shop: Shop): ShopImageDto {
    return {
      id: entity.id,
      url: entity.url,
      alt: entity.alt,
      isCover: entity.id === shop.coverId,
    };
  }
}
