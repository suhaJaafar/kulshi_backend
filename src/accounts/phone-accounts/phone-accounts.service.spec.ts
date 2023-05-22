import { Test, TestingModule } from '@nestjs/testing';
import { PhoneAccountsService } from './phone-accounts.service';

describe('PhoneAccountsService', () => {
  let service: PhoneAccountsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PhoneAccountsService],
    }).compile();

    service = module.get<PhoneAccountsService>(PhoneAccountsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
