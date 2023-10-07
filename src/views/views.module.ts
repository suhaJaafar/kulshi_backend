import { Module } from '@nestjs/common';
import { ViewService } from './views.service';
import { ViewController } from './views.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { View } from './entities/view.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([View])],

  controllers: [ViewController],
  providers: [ViewService, DbTransactionService],
  exports: [ViewService],
})
export class ViewsModule {}
