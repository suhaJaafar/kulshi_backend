import { PickType } from "@nestjs/swagger";
import { KulUnit } from "@app/entities/unit.entity";
import { FindOptionsSelect } from "typeorm";

export class UnitDto extends PickType(KulUnit, ["id", "name"]) {
  static get Select(): FindOptionsSelect<KulUnit> {
    return {
      id: true,
      name: true,
    };
  }

  static fromEntity(entity: KulUnit): UnitDto {
    return {
      id: entity.id,
      name: entity.name,
    };
  }
}
