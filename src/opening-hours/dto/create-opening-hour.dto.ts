import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsUUID, IsEnum } from 'class-validator';
import { Weekday } from '../enums';

export class CreateOpeningHourDto {
  @ApiProperty({ type: Date })
  @IsDateString()
  openFrom: Date;

  @ApiProperty()
  @IsDateString()
  openTo: Date;

  @ApiProperty({ enum: Weekday })
  @IsEnum(Weekday)
  day: Weekday;

  @IsUUID()
  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    format: 'uuid',
  })
  shopId: string;
}
