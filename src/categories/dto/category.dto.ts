import { ImageDto } from "@app/dto/image.dto";
import { Category } from "@app/entities/category.entity";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class CategoryDto extends PickType(Category, [
  "id",
  "name",
  "description",
  "keywords",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  static get Select(): FindOptionsSelect<CategoryDto> {
    return {
      id: true,
      name: true,
      description: true,
      keywords: true,
      image: ImageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<CategoryDto> {
    return {
      image: true,
    };
  }

  static fromEntity(entity: Category): CategoryDto {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      keywords: entity.keywords,
      image: entity.image ? ImageDto.fromEntity(entity.image) : undefined,
    };
  }
}
