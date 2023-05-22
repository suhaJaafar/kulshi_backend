import { Test, TestingModule } from '@nestjs/testing';
import { PhoneAccountsController } from './phone-accounts.controller';

describe('PhoneAccountsController', () => {
  let controller: PhoneAccountsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PhoneAccountsController],
    }).compile();

    controller = module.get<PhoneAccountsController>(PhoneAccountsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
