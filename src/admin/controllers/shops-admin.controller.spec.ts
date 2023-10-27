import { Test, TestingModule } from "@nestjs/testing";
import { ShopsAdminController } from "./shops-admin.controller";

describe("ShopsAdminController", () => {
  let controller: ShopsAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopsAdminController],
    }).compile();

    controller = module.get<ShopsAdminController>(ShopsAdminController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
