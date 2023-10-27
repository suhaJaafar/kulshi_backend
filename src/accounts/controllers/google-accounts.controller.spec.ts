import { Test, TestingModule } from "@nestjs/testing";
import { GoogleAccountsController } from "./google-accounts.controller";

describe("GoogleAccountsController", () => {
  let controller: GoogleAccountsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GoogleAccountsController],
    }).compile();

    controller = module.get<GoogleAccountsController>(GoogleAccountsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
