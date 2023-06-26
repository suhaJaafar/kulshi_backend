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
  @ApiProperty({ example: 'User ID', format: 'uuid' })
  shopId: string;

  @IsUUID()
  @ApiProperty({ example: 'User ID', format: 'uuid' })
  userId: string;
}
