import { Module } from "@nestjs/common";
import { AlgoliaService } from "./services/algolia.service";
import { ConfigModule } from "@nestjs/config";
import { Algolia } from "./providers/algolia";

@Module({
  imports: [ConfigModule],
  providers: [Algolia, AlgoliaService],
  exports: [AlgoliaService],
})
export class AlgoliaModule {}
