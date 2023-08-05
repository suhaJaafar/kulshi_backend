import { Service } from '../entities/service.entity';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

const ServiceProps: Array<keyof Service> = [
  'name',
  'summary',
  'description',
  'available',
  'cost',
  'createdAt',
  'updatedAt',
];

export class FindServicesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(ServiceProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Service;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }): boolean | undefined => {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'boolean') return parsed;
    } catch (_) {}
    return undefined;
  })
  @ApiProperty({
    required: false,
    type: Boolean,
    description: 'Service status (available or unavailable)',
  })
  available?: boolean;
}

export class FindManyServicesDto implements FindManyResponse<Service> {
  @ApiProperty({ type: [Service] })
  data: Service[];

  @ApiProperty()
  total: number;
}

export class SearchResultService {
  @ApiProperty({ type: [Service] })
  hits: Service[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
