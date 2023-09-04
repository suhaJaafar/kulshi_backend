import { Module } from '@nestjs/common';
import { ShopPopularityService } from './shop-popularity.service';
import { ShopPopularityController } from './shop-popularity.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopPopularity } from './entities/shop-popularity.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShopPopularity])],
  controllers: [ShopPopularityController],
  providers: [ShopPopularityService],
})
export class ShopPopularityModule {}
