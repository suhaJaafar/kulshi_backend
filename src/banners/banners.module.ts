import { Module } from '@nestjs/common';
import { BannersService } from './banners.service';
import { BannersController } from './banners.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { Banner } from './entities/banner.entity';
import { Image } from '../images/entities/image.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { BannerStatusJob } from './banner-status.job';

@Module({
  imports: [TypeOrmModule.forFeature([Banner, Image]), CloudinaryModule],
  controllers: [BannersController],
  providers: [BannersService, DbTransactionService, BannerStatusJob],
})
export class BannersModule {}
