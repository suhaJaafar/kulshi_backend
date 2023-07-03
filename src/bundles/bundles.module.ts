import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { Service } from 'src/services/entities/service.entity';
import { Unit } from 'src/units/entities/unit.entity';
import { User } from 'src/users/entities/user.entity';
import { Shop } from 'src/shops/entities/shop.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Bundle, Service, Unit, User, Shop])],
  controllers: [BundlesController],
  providers: [BundlesService, DbTransactionService],
})
export class BundlesModule {}
