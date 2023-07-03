import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsDateString, IsUUID } from 'class-validator';

export class CreateOpeningHourDto {
  @ApiProperty({ type: Date })
  @IsDateString()
  timeFrom: Date;

  @ApiProperty()
  @IsDateString()
  timeTo: Date;

  @ApiProperty()
  @IsString()
  day: string;

  @IsUUID()
  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    format: 'uuid',
  })
  shopId: string;
}
