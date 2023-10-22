import { Test, TestingModule } from "@nestjs/testing";
import { FacebookClient } from "./facebook";

describe("Facebook", () => {
  let provider: FacebookClient;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FacebookClient],
    }).compile();

    provider = module.get<FacebookClient>(FacebookClient);
  });

  it("should be defined", () => {
    expect(provider).toBeDefined();
  });
});
