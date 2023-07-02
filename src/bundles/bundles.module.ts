import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Bundle])],
  controllers: [BundlesController],
  providers: [BundlesService],
})
export class BundlesModule {}
