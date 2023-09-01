import { Module } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import { GeolocationController } from './geolocation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KulGeolocation } from './entities/kul-geolocation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([KulGeolocation])],
  controllers: [GeolocationController],
  providers: [GeolocationService],
})
export class GeolocationModule {}
