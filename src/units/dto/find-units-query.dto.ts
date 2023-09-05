import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { KulUnit } from '../entities/unit.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const UnitProps: Array<keyof KulUnit> = [
  'id',
  'name',
  'createdAt',
  'updatedAt',
];

export class FindUnitsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(UnitProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof KulUnit;
}
export class FindManyUnitsDto extends findManyDto<KulUnit>(KulUnit) {}
