import { PartialType } from "@nestjs/swagger";
import {
  CreateOpeningHourDto,
  CreateOpeningHourV2Dto,
} from "@app/dto/create-opening-hour.dto";

export class UpdateOpeningHourDto extends PartialType(CreateOpeningHourDto) {}

export class UpdateOpeningHourV2Dto extends PartialType(
  CreateOpeningHourV2Dto,
) {}
