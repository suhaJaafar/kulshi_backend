import { PickType } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";
import { ImageDto } from "@app/dto/image.dto";
import { ServiceDto } from "@app/dto/service.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { BundleDto } from "@app/dto/bundle.dto";

export class ShopDto extends PickType(Shop, [
  "id",
  "name",
  "bio",
  "description",
  "active",
]) {
  images: ImageDto[];
  cover?: ImageDto;
  // openingHours: OpeningHourDto[];
  services: ServiceDto[];
  bundles: BundleDto[];

  static get Select(): FindOptionsSelect<Shop> {
    return {
      id: true,
      name: true,
      bio: true,
      description: true,
      active: true,
      // Selected to be used in the queryCover method
      coverId: true,
      images: ImageDto.Select,
      // openingHours: OpeningHourDto.Select,
      services: ServiceDto.Select,
      bundles: BundleDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Shop> {
    return {
      images: true,
      openingHours: true,
      services: true,
      bundles: true,
    };
  }
}
