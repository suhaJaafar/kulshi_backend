import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../entities/shop.entity';
import { findManyDto } from '../../common/dto/find-many.dto';
import { Transform } from 'class-transformer';
import {
  parseStringInt,
  parseStringIntArray,
} from '../../common/utils/parsers.util';

const OrderProps: Array<keyof Shop> = [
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
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Shop;

  @Transform(parseStringIntArray)
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiProperty({ required: false, isArray: true, type: Number })
  categoriesIds?: number[];
}

export class FindNearShopsQueryDto extends FindShopsQueryDto {
  @ApiProperty({ type: 'decimal', example: 12.37287323, required: false })
  @IsOptional()
  lat?: number;

  @ApiProperty({ type: 'decimal', example: 0.237848734, required: false })
  @IsOptional()
  lng?: number;

  @IsNumber()
  @Transform(parseStringInt)
  @IsOptional()
  @ApiProperty({ example: 10000, required: false, type: 'number' })
  maxDistance?: number;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
