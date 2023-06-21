import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Banner } from './entities/banner.entity';
import { Image } from '../images/entities/image.entity';
import { BannersController } from './banners.controller';
import { BannersService } from './banners.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { DbTransactionService } from '../common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([Banner, Image]), CloudinaryModule],
  controllers: [BannersController],
  providers: [BannersService, DbTransactionService],
})
export class BannersModule {}
