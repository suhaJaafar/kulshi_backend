import { PartialType } from '@nestjs/swagger';
import { CreateShopPopularityDto } from './create-shop-popularity.dto';

export class UpdateShopPopularityDto extends PartialType(
  CreateShopPopularityDto,
) {}
