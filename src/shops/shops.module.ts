import { Module } from '@nestjs/common';
import { ShopsService } from './shops.service';
import { ShopsController } from './shops.controller';
import { Shop } from './entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { KulImage } from '../images/entities/kul-image.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { Service } from '../services/entities/service.entity';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { OpeningHour } from '../opening-hours/entities/opening-hour.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';
import { CategoriesModule } from '../categories/categories.module';
import { ShopPopularityService } from 'src/shop-popularity/shop-popularity.service';
import { ShopPopularity } from 'src/shop-popularity/entities/shop-popularity.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Shop,
      User,
      KulImage,
      Service,
      PhoneNumber,
      OpeningHour,
      KulGeolocation,
      ShopPopularity,
    ]),
    CloudinaryModule,
    CategoriesModule,
  ],
  controllers: [ShopsController],
  providers: [
    ShopsService,
    UsersService,
    ShopPopularityService,
    DbTransactionService,
  ],
  exports: [ShopsService],
})
export class ShopsModule {}
