import { Module } from '@nestjs/common';
import { PopularityService } from './popularity.service';
import { PopularityController } from './popularity.controller';
import { Popularity } from './entities/popularity.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopsModule } from 'src/shops/shops.module';
import { ServicesModule } from 'src/services/services.module';
import { Shop } from 'src/shops/entities/shop.entity';
import { Service } from 'src/services/entities/service.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Popularity, Shop]),
    ShopsModule,
    // ServicesModule,
  ],
  controllers: [PopularityController],
  providers: [PopularityService],
})
export class PopularityModule {}
