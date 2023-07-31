import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('shops')
  async searchShops(@Query('q') query: string) {
    return this.searchService.searchShops(query);
  }
}
