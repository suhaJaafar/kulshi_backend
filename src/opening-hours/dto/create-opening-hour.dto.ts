import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsNotEmpty } from 'class-validator';
import { Weekday } from '../enums';

export class CreateOpeningHourDto {
  @ApiProperty({ type: Date })
  @IsNotEmpty()
  @IsDate()
  openFrom: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  openTo: Date;

  @ApiProperty({ enum: Weekday })
  @IsNotEmpty()
  @IsEnum(Weekday)
  day: Weekday;
}
