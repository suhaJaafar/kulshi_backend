import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { CreateShopDto } from './create-shop.dto';
import { Shop } from '../entities/shop.entity';

export class UpdateShopDto extends IntersectionType(
  PartialType(OmitType(CreateShopDto, ['userId'])),
  PartialType(PickType(Shop, ['active', 'coverId'])),
) {}
