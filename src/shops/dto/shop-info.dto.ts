import { ApiProperty, PickType } from "@nestjs/swagger";
import { Shop } from "@app/entities/shop.entity";
import { CategoryDto } from "@app/dto/category.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class ShopInfoDto extends PickType(Shop, [
  "id",
  "active",
  "name",
  "bio",
  "description",
]) {
  @ApiProperty({ type: CategoryDto, isArray: true })
  categories: CategoryDto[];

  static get Select(): FindOptionsSelect<Shop> {
    return {
      id: true,
      active: true,
      name: true,
      bio: true,
      description: true,
      // TODO: Add when pagination.util is fixed
      // categories: CategoryDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Shop> {
    return {
      categories: CategoryDto.Relations,
    };
  }

  static fromEntity(entity: Shop): ShopInfoDto {
    return {
      id: entity.id,
      active: entity.active,
      name: entity.name,
      bio: entity.bio,
      description: entity.description,
      categories: entity.categories?.map(CategoryDto.fromEntity) ?? [],
    };
  }
}
