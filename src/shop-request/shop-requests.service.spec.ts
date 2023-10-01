import { Test, TestingModule } from '@nestjs/testing';
import { ShopRequestsService } from './shop-requests.service';

describe('ShopRequestService', () => {
  let service: ShopRequestsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShopRequestsService],
    }).compile();

    service = module.get<ShopRequestsService>(ShopRequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
