import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../entities/shop.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const ShopProps: Array<keyof Shop> = [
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
  @IsIn(ShopProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Shop;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  state?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, type: String })
  country?: string;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
