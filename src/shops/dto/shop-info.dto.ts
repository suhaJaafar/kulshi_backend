import { ApiProperty, PickType } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";
import { CategoryDto } from "@app/dto/category.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { ImageDto } from "@app/dto/image.dto";

export class ShopInfoDto extends PickType(Shop, [
  "id",
  "active",
  "name",
  "bio",
  "description",
]) {
  @ApiProperty({ type: CategoryDto, isArray: true })
  categories: CategoryDto[];

  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  static get Select(): FindOptionsSelect<Shop> {
    return {
      id: true,
      active: true,
      name: true,
      bio: true,
      description: true,
      categories: CategoryDto.Select,
      images: ImageDto.Select,
      coverId: true,
    };
  }

  static get Relations(): FindOptionsRelations<Shop> {
    return {
      categories: CategoryDto.Relations,
      images: true,
    };
  }

  static fromEntity(entity: Shop): ShopInfoDto {
    const coverImage = entity.images?.find(
      (image) => image.id === entity.coverId,
    );
    return {
      id: entity.id,
      active: entity.active,
      name: entity.name,
      bio: entity.bio,
      description: entity.description,
      categories: entity.categories?.map(CategoryDto.fromEntity) ?? [],
      cover: coverImage ? ImageDto.fromEntity(coverImage) : undefined,
    };
  }
}
