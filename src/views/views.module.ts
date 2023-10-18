import { Module } from '@nestjs/common';
import { ViewService } from './views.service';
import { ViewController } from './views.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { View } from './entities/view.entity';

@Module({
  imports: [TypeOrmModule.forFeature([View])],

  controllers: [ViewController],
  providers: [ViewService],
  exports: [ViewService],
})
export class ViewsModule {}
