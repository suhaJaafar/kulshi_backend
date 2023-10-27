import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ArchivesService } from "@app/services/archives.service";
import { Archive } from "@app/entities/archive.entity";
import { ArchivesController } from "./controllers/archives.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Archive])],
  controllers: [ArchivesController],
  providers: [ArchivesService],
  exports: [ArchivesService],
})
export class ArchivesModule {}
