import { PartialType } from "@nestjs/swagger";
import { CreateUnitDto } from "@app/dto/create-unit.dto";

export class UpdateUnitDto extends PartialType(CreateUnitDto) {}
