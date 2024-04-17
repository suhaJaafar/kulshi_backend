import { PickType } from "@nestjs/swagger";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { FindOptionsSelect } from "typeorm";

export class OpeningHourDto extends PickType(OpeningHour, [
  "id",
  "day",
  "openFrom",
  "openTo",
]) {
  static get Select(): FindOptionsSelect<OpeningHour> {
    return {
      id: true,
      day: true,
      openFrom: true,
      openTo: true,
    };
  }

  static fromEntity(entity: OpeningHour): OpeningHourDto {
    return {
      id: entity.id,
      day: entity.day,
      openFrom: entity.openFrom,
      openTo: entity.openTo,
    };
  }
}
