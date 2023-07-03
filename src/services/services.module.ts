import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from 'src/images/entities/image.entity';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { User } from 'src/users/entities/user.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { ImagesModule } from 'src/images/images.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service, Unit, Image, User, Shop]),
    CloudinaryModule,
    ImagesModule,
  ],
  controllers: [ServicesController],
  providers: [ServicesService, DbTransactionService],
})
export class ServicesModule {}
