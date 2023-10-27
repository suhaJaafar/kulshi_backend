import { PickType } from "@nestjs/swagger";
import { KulUnit } from "@app/entities/unit.entity";

export class CreateUnitDto extends PickType(KulUnit, ["name"]) {}
