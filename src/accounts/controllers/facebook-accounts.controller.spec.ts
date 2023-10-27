import { Test, TestingModule } from "@nestjs/testing";
import { FacebookAccountsController } from "./facebook-accounts.controller";
import { FacebookAccountsService } from "../services/facebook-accounts.service";

describe("FacebookAccountsController", () => {
  let controller: FacebookAccountsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FacebookAccountsController],
      providers: [FacebookAccountsService],
    }).compile();

    controller = module.get<FacebookAccountsController>(
      FacebookAccountsController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
