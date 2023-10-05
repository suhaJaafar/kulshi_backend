import { Test, TestingModule } from '@nestjs/testing';
import { Facebook } from './facebook';

describe('Facebook', () => {
  let provider: Facebook;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Facebook],
    }).compile();

    provider = module.get<Facebook>(Facebook);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
