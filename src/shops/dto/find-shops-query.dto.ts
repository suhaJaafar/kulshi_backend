import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../entities/shop.entity';
import { findManyDto } from '../../common/dto/find-many.dto';

export const OrderProps: Array<keyof Shop> = [
  'id',
  'name',
  'bio',
  'description',
  'active',
  'approved',
  'createdAt',
  'updatedAt',
];

export class FindShopsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn([...OrderProps, 'popularity'])
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Shop | 'popularity';
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
