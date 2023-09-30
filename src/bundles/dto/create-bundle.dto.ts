import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsUUID } from 'class-validator';
import { Bundle } from '../entities/bundle.entity';

export class CreateBundleDto extends PickType(Bundle, [
  'name',
  'description',
  'price',
  'active',
]) {
  @IsArray()
  @IsInt({ each: true })
  @IsNotEmpty()
  @ApiProperty({ type: Number, isArray: true })
  servicesIds: number[];

  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({ type: String, format: 'uuid' })
  shopId: string;
}
