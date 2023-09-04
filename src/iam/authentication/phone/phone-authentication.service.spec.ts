import { Test, TestingModule } from '@nestjs/testing';
import { PhoneAuthenticationService } from './phone-authentication.service';

describe('PhoneAuthenticationService', () => {
  let service: PhoneAuthenticationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PhoneAuthenticationService],
    }).compile();

    service = module.get<PhoneAuthenticationService>(
      PhoneAuthenticationService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
