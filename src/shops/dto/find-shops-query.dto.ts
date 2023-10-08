import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../entities/shop.entity';
import { findManyDto } from '../../common/dto/find-many.dto';
import { Transform } from 'class-transformer';
import { parseStringIntArray } from '../../common/utils/parsers.util';

export const OrderProps: Array<keyof Shop> = [
  'id',
  'name',
  'bio',
  'description',
  'active',
  'approvedAt',
  'createdAt',
  'updatedAt',
];

export class FindShopsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn([...OrderProps, 'popularity'])
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Shop | 'popularity';

  @Transform(parseStringIntArray)
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiProperty({ required: false, isArray: true, type: Number })
  categoriesIds?: number[] | undefined;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
