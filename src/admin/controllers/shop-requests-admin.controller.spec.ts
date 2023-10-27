import { Test, TestingModule } from "@nestjs/testing";
import { ShopRequestsAdminController } from "./shop-requests-admin.controller";

describe("ShopRequestsAdminController", () => {
  let controller: ShopRequestsAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopRequestsAdminController],
    }).compile();

    controller = module.get<ShopRequestsAdminController>(
      ShopRequestsAdminController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
