import { PartialType } from "@nestjs/swagger";
import { CreateOpeningHourDto } from "@app/dto/create-opening-hour.dto";

export class UpdateOpeningHourDto extends PartialType(CreateOpeningHourDto) {}
