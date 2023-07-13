import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateOpeningHourDto } from './create-opening-hour.dto';
// import { Weekday } from '../enums';

export class UpdateOpeningHourDto extends PartialType(
  OmitType(CreateOpeningHourDto, ['shopId']),
) {}

// export class UpdateOpeningHourByIdDto extends PartialType(
//   CreateOpeningHourDto,
// ) {
//   openFrom: Date;

//   openTo: Date;

//   day: Weekday;
// }
