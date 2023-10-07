import { Service } from '../entities/service.entity';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { findManyDto } from 'src/common/dto/find-many.dto';
import { parseStringBoolean } from '../../common/utils/parsers.util';

export const OrderProps: Array<keyof Service> = [
  'id',
  'name',
  'summary',
  'description',
  'active',
  'price',
  'createdAt',
  'updatedAt',
];

export class FindServicesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn([...OrderProps, 'popularity'])
  // @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Service | 'popularity';

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  active?: boolean;
}

export class FindManyServicesDto extends findManyDto<Service>(Service) {}
