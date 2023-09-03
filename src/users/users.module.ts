import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { ConfigService } from '@nestjs/config';
import { KulImage } from '../images/entities/kul-image.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { Service } from '../services/entities/service.entity';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      KulImage,
      Service,
      PhoneNumber,
      KulGeolocation,
    ]),
    CloudinaryModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, ConfigService, DbTransactionService],
  exports: [UsersService],
})
export class UsersModule {}
