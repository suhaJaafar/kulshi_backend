import { IsOptional } from 'class-validator';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';

export class CreateFavoriteDto {
  @IsOptional()
  shop?: Shop;

  @IsOptional()
  service?: Service;
}
