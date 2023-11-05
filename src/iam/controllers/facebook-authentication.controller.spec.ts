import { Test, TestingModule } from "@nestjs/testing";
import { FacebookAuthenticationController } from "./facebook-authentication.controller";

describe("FacebookAuthenticationController", () => {
  let controller: FacebookAuthenticationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FacebookAuthenticationController],
    }).compile();

    controller = module.get<FacebookAuthenticationController>(
      FacebookAuthenticationController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
