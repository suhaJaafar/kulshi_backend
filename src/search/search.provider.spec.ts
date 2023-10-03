import { Test, TestingModule } from '@nestjs/testing';
import { SearchProvider } from './search.provider';

describe('SearchProvider', () => {
  let provider: SearchProvider;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SearchProvider],
    }).compile();

    provider = module.get<SearchProvider>(SearchProvider);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
