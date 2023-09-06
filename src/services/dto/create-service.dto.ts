import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { parseStringInt } from '../../common/utils/parsers.util';
import { Service } from '../entities/service.entity';

export class CreateServiceDto extends PickType(Service, [
  'name',
  'description',
  'summary',
  'available',
  'price',
]) {
  @Transform(parseStringInt)
  @IsNumber()
  @ApiProperty({ example: 1 })
  unitId: number;

  @Transform(parseStringInt)
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    nullable: true,
    required: false,
  })
  file?: Express.Multer.File;
}
