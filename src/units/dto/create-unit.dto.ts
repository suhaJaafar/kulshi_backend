import { ApiProperty } from '@nestjs/swagger';
import { UnitOwnerType } from '../enums';
import { IsEnum, IsString } from 'class-validator';

export class CreateUnitDto {
  @IsString()
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @IsEnum(UnitOwnerType)
  @ApiProperty({ enum: UnitOwnerType })
  ownerType: UnitOwnerType;
}
