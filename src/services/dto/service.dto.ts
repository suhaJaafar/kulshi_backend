import { ApiProperty, PickType } from "@nestjs/swagger";
import { Service } from "@app/entities/service.entity";
import { ImageDto } from "@app/dto/image.dto";
import { CategoryDto } from "@app/dto/category.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { UnitDto } from "@app/dto/Unit.dto";

export class ServiceDto extends PickType(Service, [
  "id",
  "name",
  "summary",
  "description",
  "price",
  "priceTo",
  "active",
  "shopId",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  cover?: ImageDto;

  @ApiProperty({ type: CategoryDto, nullable: true })
  category?: CategoryDto;

  @ApiProperty({ type: UnitDto, nullable: true })
  unit?: UnitDto;

  static get Select(): FindOptionsSelect<Service> {
    return {
      id: true,
      name: true,
      summary: true,
      description: true,
      price: true,
      priceTo: true,
      active: true,
      unit: UnitDto.Select,
      cover: ImageDto.Select,
      category: CategoryDto.Select,
      shop: { id: true },
    };
  }

  static get Relations(): FindOptionsRelations<Service> {
    return {
      unit: true,
      cover: true,
      category: CategoryDto.Relations,
      shop: true,
    };
  }

  static fromEntity(entity: Service): ServiceDto {
    return {
      id: entity.id,
      name: entity.name,
      summary: entity.summary,
      description: entity.description,
      price: entity.price,
      priceTo: entity.priceTo,
      active: entity.active,
      shopId: entity.shop.id,
      unit: entity.unit ? UnitDto.fromEntity(entity.unit) : undefined,
      cover: entity.cover ? ImageDto.fromEntity(entity.cover) : undefined,
      category: entity.category
        ? CategoryDto.fromEntity(entity.category)
        : undefined,
    };
  }
}
