import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { DbTransactionService } from '../common/services/db-transaction';
import { ImagesModule } from '../images/images.module';
import { UnitsModule } from '../units/units.module';
import { ShopsModule } from '../shops/shops.module';
import { IamModule } from '../iam/iam.module';
import { PopularityModule } from 'src/popularity/popularity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service]),
    CloudinaryModule,
    ImagesModule,
    UnitsModule,
    ShopsModule,
    IamModule,
    PopularityModule,
  ],
  controllers: [ServicesController],
  providers: [ServicesService, DbTransactionService],
  exports: [ServicesService],
})
export class ServicesModule {}
