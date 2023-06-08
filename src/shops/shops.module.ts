import { Module } from '@nestjs/common';
import { ShopsService } from './shops.service';
import { ShopsController } from './shops.controller';
import { Shop } from './entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';
import { User } from 'src/users/entities/user.entity';
import { Image } from 'src/images/entities/image.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [TypeOrmModule.forFeature([Shop, User, Image]), CloudinaryModule],
  controllers: [ShopsController],
  providers: [ShopsService, UsersService, DbTransactionService],
})
export class ShopsModule {}
