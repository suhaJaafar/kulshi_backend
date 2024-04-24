import { Bundle } from "@app/entities/bundle.entity";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class BundleOrderDto extends PickType(Bundle, [
    "id",
    "name",
    "description",
    "price",
    "updatedAt"
  ]) {
    @ApiProperty({ type: "integer", isArray: true })
    servicesIds: number[];
  
    static get Select(): FindOptionsSelect<Bundle> {
      return {
        id: true,
        name: true,
        description: true,
        price: true,
        updatedAt: true,
        services: { id: true },
      };
    }
  
    static get Relations(): FindOptionsRelations<Bundle> {
      return {
        services: true,
    };
    }
  
    static fromEntity(entity: Bundle): BundleOrderDto {
      return {
        id: entity.id,
        name: entity.name,
        description: entity.description,
        price: entity.price,
        updatedAt: entity.updatedAt,
        servicesIds: entity.services?.map((service) => service.id) ?? [],
    };
    }
  }