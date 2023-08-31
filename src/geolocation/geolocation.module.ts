import { Module } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import { GeolocationController } from './geolocation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([KulGeolocation, Shop, User])],
  controllers: [GeolocationController],
  providers: [GeolocationService],
})
export class GeolocationModule {}
