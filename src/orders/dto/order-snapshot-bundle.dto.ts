import { PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { BundleDto } from "@app/dto/bundle.dto";
import { Bundle } from "@app/entities/bundle.entity";

export class OrderSnapshotBundleDto extends PickType(BundleDto, [
  "id",
  "name",
  "price",
  "description",
  "servicesIds",
]) {
  static get Select(): FindOptionsSelect<Bundle> {
    return {
      id: true,
      name: true,
      price: true,
      description: true,
      services: { id: true },
    };
  }

  static get Relations(): FindOptionsRelations<Bundle> {
    return {
      services: true,
    };
  }

  static fromEntity(entity: Bundle): OrderSnapshotBundleDto {
    return {
      id: entity.id,
      name: entity.name,
      price: entity.price,
      description: entity.description,
      servicesIds: entity.services.map((service) => service.id),
    };
  }
}
