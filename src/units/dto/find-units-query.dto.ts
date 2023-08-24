import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Unit } from '../entities/unit.entity';

const UnitProps: Array<keyof Unit> = ['id', 'name', 'createdAt', 'updatedAt'];

export class FindUnitsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(UnitProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Unit;
}

export class FindManyUnitsDto implements FindManyResponse<Unit> {
  @ApiProperty({ type: [Unit] })
  data: Unit[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  offset: number;

  @ApiProperty()
  limit: number;
}
