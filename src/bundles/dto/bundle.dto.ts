import { ApiProperty, PickType } from "@nestjs/swagger";
import { Bundle } from "@app/entities/bundle.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class BundleDto extends PickType(Bundle, [
  "id",
  "name",
  "description",
  "price",
  "active",
  "shopId",
]) {
  @ApiProperty({ type: "integer", isArray: true })
  servicesIds: number[];

  static get Select(): FindOptionsSelect<Bundle> {
    return {
      id: true,
      name: true,
      description: true,
      price: true,
      active: true,
      shop: { id: true },
      services: { id: true },
    };
  }

  static get Relations(): FindOptionsRelations<Bundle> {
    return {
      services: true,
      shop: true,
    };
  }

  static fromEntity(entity: Bundle): BundleDto {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      price: entity.price,
      active: entity.active,
      shopId: entity.shop.id,
      servicesIds: entity.services?.map((service) => service.id) ?? [],
    };
  }
}
