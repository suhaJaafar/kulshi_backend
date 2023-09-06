import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../entities/shop.entity';
import { findManyDto } from '../../common/dto/find-many.dto';

const OrderProps: Array<keyof Shop> = [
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
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Shop;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
