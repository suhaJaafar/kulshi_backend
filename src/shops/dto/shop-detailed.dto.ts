import { BundleDto } from "@app/dto/bundle.dto";
import { CategoryDto } from "@app/dto/category.dto";
import { GeolocationDto } from "@app/dto/geolocation.dto";
import { ImageDto } from "@app/dto/image.dto";
import { OpeningHourDto } from "@app/dto/opening-hour.dto";
import { ServiceDto } from "@app/dto/service.dto";
import { Shop } from "@app/entities/shop.entity";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class ShopDetailedDto extends PickType(Shop, [
  "id",
  "name",
  "bio",
  "description",
  "active",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  @ApiProperty({ type: ImageDto, isArray: true })
  images: ImageDto[];

  @ApiProperty({ type: ServiceDto, isArray: true })
  services: ServiceDto[];

  @ApiProperty({ type: BundleDto, isArray: true })
  bundles: BundleDto[];

  @ApiProperty({ type: OpeningHourDto, isArray: true })
  openingHours: OpeningHourDto[];

  @ApiProperty({ type: GeolocationDto, nullable: true })
  location?: GeolocationDto;

  @ApiProperty({ type: CategoryDto, isArray: true })
  categories: CategoryDto[];

  static get Select(): FindOptionsSelect<Shop> {
    return {
      id: true,
      name: true,
      bio: true,
      description: true,
      active: true,
      coverId: true,
      images: ImageDto.Select,
      services: ServiceDto.Select,
      bundles: BundleDto.Select,
      openingHours: OpeningHourDto.Select,
      location: GeolocationDto.Select,
      categories: CategoryDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Shop> {
    return {
      images: true,
      openingHours: true,
      location: true,
      services: ServiceDto.Relations,
      bundles: BundleDto.Relations,
      categories: CategoryDto.Relations,
    };
  }

  static fromEntity(entity: Shop): ShopDetailedDto {
    const coverImage = entity.images?.find((i) => i.id === entity.coverId);
    return {
      id: entity.id,
      name: entity.name,
      bio: entity.bio,
      description: entity.description,
      active: entity.active,
      cover: coverImage ? ImageDto.fromEntity(coverImage) : undefined,
      images:
        entity.images
          ?.filter((i) => i.id !== entity.coverId)
          .map(ImageDto.fromEntity) ?? [],
      services: entity.services?.map(ServiceDto.fromEntity) ?? [],
      bundles: entity.bundles?.map(BundleDto.fromEntity) ?? [],
      openingHours: entity.openingHours?.map(OpeningHourDto.fromEntity) ?? [],
      location: entity.location
        ? GeolocationDto.fromEntity(entity.location)
        : undefined,
      categories: entity.categories?.map(CategoryDto.fromEntity) ?? [],
    };
  }
}
