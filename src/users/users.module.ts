import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { ConfigService } from '@nestjs/config';
import { Image } from '../images/entities/image.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { Service } from 'src/services/entities/service.entity';
import { PhoneNumber } from 'src/phone-numbers/entities/phone-number.entity';
import { Shop } from 'src/shops/entities/shop.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Image, Service, PhoneNumber, Shop]),
    CloudinaryModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, ConfigService, DbTransactionService],
  exports: [UsersService],
})
export class UsersModule {}
