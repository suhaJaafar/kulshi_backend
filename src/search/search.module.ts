import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { ConfigModule } from '@nestjs/config';
import { SearchProvider } from './search.provider';
import { SearchController } from './search.controller';

@Module({
  providers: [ConfigModule, SearchProvider, SearchService],
  exports: [SearchProvider, SearchService],
  controllers: [SearchController],
})
export class SearchModule {}
