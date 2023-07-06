import { PartialType } from '@nestjs/swagger';
import { CreateOpeningHourDto } from './create-opening-hour.dto';
import { Weekday } from '../enums';

export class UpdateOpeningHourDto extends PartialType(CreateOpeningHourDto) {}

export class UpdateOpeningHourByIdDto extends PartialType(
  CreateOpeningHourDto,
) {
  timeFrom: Date;

  timeTo: Date;

  day: Weekday;
}
