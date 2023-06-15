import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from 'src/images/entities/image.entity';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([Service, Unit, Image]), CloudinaryModule],
  controllers: [ServicesController],
  providers: [ServicesService, DbTransactionService],
})
export class ServicesModule {}
