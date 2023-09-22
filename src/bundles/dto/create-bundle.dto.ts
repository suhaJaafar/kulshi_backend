import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsUUID } from 'class-validator';
import { Bundle } from '../entities/bundle.entity';

export class CreateBundleDto extends PickType(Bundle, [
  'name',
  'description',
  'price',
  'active',
]) {
  @IsInt({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: Number, isArray: true })
  servicesIds: number[];

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;
}
