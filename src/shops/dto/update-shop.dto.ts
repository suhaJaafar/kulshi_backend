import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { CreateShopDto } from './create-shop.dto';
import { IsInt, IsOptional } from 'class-validator';

export class UpdateShopDto extends PartialType(
  OmitType(CreateShopDto, ['userId']),
) {
  @IsOptional()
  @IsInt()
  @ApiProperty({ description: 'The ID of the image to be used as cover image' })
  coverId?: number;
}
