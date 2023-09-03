import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Bundle } from '../entities/bundle.entity';
import { findManyDto } from 'src/common/dto/find-many.dto';

const BundleProps: Array<keyof Bundle> = [
  'name',
  'description',
  'price',
  'unit',
  'shop',
  'services',
  'createdAt',
  'updatedAt',
];

export class FindBundlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(BundleProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Bundle;
}

export class FindManyBundlesDto extends findManyDto<Bundle>(Bundle) {}
