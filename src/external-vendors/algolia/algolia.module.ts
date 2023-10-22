import { Module } from "@nestjs/common";
import { AlgoliaService } from "./algolia.service";
import { ConfigModule } from "@nestjs/config";
import { Algolia } from "./algolia";

@Module({
  imports: [ConfigModule],
  providers: [Algolia, AlgoliaService],
  exports: [AlgoliaService],
})
export class AlgoliaModule {}
