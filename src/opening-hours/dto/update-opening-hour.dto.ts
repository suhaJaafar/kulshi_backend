import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateOpeningHourDto } from './create-opening-hour.dto';

export class UpdateOpeningHourDto extends PartialType(
  OmitType(CreateOpeningHourDto, ['shopId']),
) {}
