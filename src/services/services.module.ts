import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { ImagesModule } from 'src/images/images.module';
import { UnitsModule } from '../units/units.module';
import { UsersModule } from '../users/users.module';
import { ShopsModule } from '../shops/shops.module';
import { IamModule } from '../iam/iam.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service]),
    CloudinaryModule,
    ImagesModule,
    UnitsModule,
    UsersModule,
    ShopsModule,
    IamModule,
  ],
  controllers: [ServicesController],
  providers: [ServicesService, DbTransactionService],
  exports: [ServicesService],
})
export class ServicesModule {}
