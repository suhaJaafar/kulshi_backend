import { Test, TestingModule } from "@nestjs/testing";
import { ShopRequestsNotificationService } from "./shop-requests-notification.service";

describe("ShopRequestsNotificationService", () => {
  let service: ShopRequestsNotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShopRequestsNotificationService],
    }).compile();

    service = module.get<ShopRequestsNotificationService>(
      ShopRequestsNotificationService,
    );
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
