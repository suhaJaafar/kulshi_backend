import { ApiProperty } from '@nestjs/swagger';
import { UnitOwnerType } from '../enums';

export class CreateUnitDto {
  @ApiProperty({ example: 'Unit Name' })
  name: string;

  @ApiProperty({ enum: UnitOwnerType })
  ownerType: UnitOwnerType;

  @ApiProperty({ type: Number })
  serviceId: number;
}
