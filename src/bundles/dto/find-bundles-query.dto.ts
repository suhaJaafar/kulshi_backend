import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Bundle } from '../entities/bundle.entity';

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

export class FindManyBundlesDto implements FindManyResponse<Bundle> {
  @ApiProperty({ type: [Bundle] })
  data: Bundle[];

  @ApiProperty()
  total: number;
}

export class SearchResultBundle {
  @ApiProperty({ type: [Bundle] })
  hits: Bundle[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
