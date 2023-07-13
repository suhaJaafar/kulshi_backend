import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsUUID, IsEnum, IsNotEmpty, IsDate } from 'class-validator';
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

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;
}
