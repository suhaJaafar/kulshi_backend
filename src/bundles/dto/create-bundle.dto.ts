import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';
import { Bundle } from '../entities/bundle.entity';

export class CreateBundleDto extends PickType(Bundle, [
  'name',
  'description',
  'price',
]) {
  @IsInt()
  @ApiProperty()
  unitId: number;

  @IsInt({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: Number, isArray: true })
  servicesIds: number[];
}
