import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { Service } from "@app/entities/service.entity";
import { UnitDto } from "@app/dto/Unit.dto";

export class OrderSnapshotServiceDto extends PickType(Service, [
  "id",
  "name",
  "price",
  "priceTo",
  "description",
  "summary",
]) {
  @ApiProperty({ type: UnitDto })
  unit: UnitDto;

  static get Select(): FindOptionsSelect<Service> {
    return {
      id: true,
      name: true,
      price: true,
      priceTo: true,
      description: true,
      summary: true,
      unit: UnitDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Service> {
    return {
      unit: true,
    };
  }

  static fromEntity(entity: Service): OrderSnapshotServiceDto {
    return {
      id: entity.id,
      name: entity.name,
      price: entity.price,
      priceTo: entity.priceTo,
      description: entity.description,
      summary: entity.summary,
      unit: entity.unit && UnitDto.fromEntity(entity.unit),
    };
  }
}
