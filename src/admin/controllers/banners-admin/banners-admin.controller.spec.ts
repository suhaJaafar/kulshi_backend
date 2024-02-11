import { Test, TestingModule } from '@nestjs/testing';
import { BannersAdminController } from './banners-admin.controller';

describe('BannersAdminController', () => {
  let controller: BannersAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BannersAdminController],
    }).compile();

    controller = module.get<BannersAdminController>(BannersAdminController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
