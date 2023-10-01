import { Test, TestingModule } from '@nestjs/testing';
import { BundlesAdminController } from './bundles-admin.controller';

describe('AdminControllerController', () => {
  let controller: BundlesAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BundlesAdminController],
    }).compile();

    controller = module.get<BundlesAdminController>(BundlesAdminController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
