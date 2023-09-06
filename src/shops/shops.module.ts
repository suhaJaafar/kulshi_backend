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
import { KulGeolocation } from '../geolocation/entities/kul-geolocation.entity';
import { CategoriesModule } from '../categories/categories.module';
import { Popularity } from '../popularity/entities/popularity.entity';
import { PopularityService } from 'src/popularity/popularity.service';
// import { PopularityModule } from 'src/popularity/popularity.module';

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
      Popularity,
    ]),
    CloudinaryModule,
    CategoriesModule,
    // PopularityModule,
  ],
  controllers: [ShopsController],
  providers: [
    ShopsService,
    UsersService,
    DbTransactionService,
    PopularityService,
  ],
  exports: [ShopsService],
})
export class ShopsModule {}
