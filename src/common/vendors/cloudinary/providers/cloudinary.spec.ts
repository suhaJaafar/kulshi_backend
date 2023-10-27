import { Test, TestingModule } from "@nestjs/testing";
import { Cloudinary } from "./cloudinary";

describe("Cloudinary", () => {
  let provider: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Cloudinary],
    }).compile();

    provider = module.get<any>(Cloudinary as any);
  });

  it("should be defined", () => {
    expect(provider).toBeDefined();
  });
});
