import { Test, TestingModule } from "@nestjs/testing";
import { Algolia } from "./algolia";

describe("Algolia", () => {
  let provider: typeof Algolia;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Algolia],
    }).compile();

    provider = module.get<typeof Algolia>(Algolia as any);
  });

  it("should be defined", () => {
    expect(provider).toBeDefined();
  });
});
