import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OpeningHour } from '../entities/opening-hour.entity';

const OpeningHourProps: Array<keyof OpeningHour> = [
  'openFrom',
  'openTo',
  'day',
  'shop',
  'createdAt',
  'updatedAt',
];

export class FindOpeningHoursQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OpeningHourProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof OpeningHour;
}

export class FindManyOpeningHoursDto implements FindManyResponse<OpeningHour> {
  @ApiProperty({ type: [OpeningHour] })
  data: OpeningHour[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
