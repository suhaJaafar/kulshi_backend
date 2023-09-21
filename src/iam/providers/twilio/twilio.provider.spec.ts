import { Test, TestingModule } from '@nestjs/testing';
import { TwilioProvider } from './twilio.provider';

describe('Twilio', () => {
  let provider: TwilioProvider;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TwilioProvider],
    }).compile();

    provider = module.get<TwilioProvider>(TwilioProvider);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
