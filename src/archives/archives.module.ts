import { Module } from '@nestjs/common';
import { ArchivesService } from './archives.service';
import { ArchivesController } from './archives.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Archive } from './entities/archive.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Archive])],
  controllers: [ArchivesController],
  providers: [ArchivesService],
  exports: [ArchivesService],
})
export class ArchivesModule {}
