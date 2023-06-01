import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { ConfigService } from '@nestjs/config';
import { Image } from '../images/entities/image.entity';
import { DbTransactionService } from '../common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([User, Image]), CloudinaryModule],
  controllers: [UsersController],
  providers: [UsersService, ConfigService, DbTransactionService],
})
export class UsersModule {}
