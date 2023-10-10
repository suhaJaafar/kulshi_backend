import { Module } from '@nestjs/common';
import { ShopRequestsService } from './shop-requests.service';
import { ShopRequestsController } from './shop-requests.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopRequest } from './entities/shop-request.entity';
import { UsersModule } from '../users/users.module';
import { DbTransactionService } from '../common/services/db-transaction';
import { EmailService } from 'src/email/email.service';

@Module({
  imports: [TypeOrmModule.forFeature([ShopRequest]), UsersModule],
  controllers: [ShopRequestsController],
  providers: [ShopRequestsService, DbTransactionService, EmailService],
  exports: [ShopRequestsService],
})
export class ShopRequestsModule {}
