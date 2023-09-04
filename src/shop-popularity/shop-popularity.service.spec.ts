import { Test, TestingModule } from '@nestjs/testing';
import { ShopPopularityService } from './shop-popularity.service';

describe('ShopPopularityService', () => {
  let service: ShopPopularityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShopPopularityService],
    }).compile();

    service = module.get<ShopPopularityService>(ShopPopularityService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
