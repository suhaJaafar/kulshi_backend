import { PickType } from "@nestjs/swagger";
import { OpeningHour } from "@app/entities/opening-hour.entity";

export class CreateOpeningHourDto extends PickType(OpeningHour, [
  "openFrom",
  "openTo",
  "day",
]) {}
