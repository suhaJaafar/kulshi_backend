import { Test, TestingModule } from '@nestjs/testing';
import { ShopPopularityController } from './shop-popularity.controller';
import { ShopPopularityService } from './shop-popularity.service';

describe('ShopPopularityController', () => {
  let controller: ShopPopularityController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopPopularityController],
      providers: [ShopPopularityService],
    }).compile();

    controller = module.get<ShopPopularityController>(ShopPopularityController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
