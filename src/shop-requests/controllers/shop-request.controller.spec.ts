import { Test, TestingModule } from "@nestjs/testing";
import { ShopRequestsController } from "./shop-requests.controller";
import { ShopRequestsService } from "@app/services/shop-requests.service";

describe("ShopRequestController", () => {
  let controller: ShopRequestsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopRequestsController],
      providers: [ShopRequestsService],
    }).compile();

    controller = module.get<ShopRequestsController>(ShopRequestsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
