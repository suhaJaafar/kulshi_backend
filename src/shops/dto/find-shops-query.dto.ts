import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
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
  @IsBoolean()
  @ApiProperty({ required: false, type: Boolean })
  popular?: boolean;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
