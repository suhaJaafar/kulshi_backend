import { Test, TestingModule } from "@nestjs/testing";
import { Algolia } from "./algolia";

describe("Algolia", () => {
  let provider: Algolia;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Algolia],
    }).compile();

    provider = module.get<Algolia>(Algolia);
  });

  it("should be defined", () => {
    expect(provider).toBeDefined();
  });
});
