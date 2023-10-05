import { Test, TestingModule } from '@nestjs/testing';
import { FacebookAuthenticationService } from './facebook-authentication.service';

describe('FacebookAuthenticationService', () => {
  let service: FacebookAuthenticationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FacebookAuthenticationService],
    }).compile();

    service = module.get<FacebookAuthenticationService>(
      FacebookAuthenticationService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
