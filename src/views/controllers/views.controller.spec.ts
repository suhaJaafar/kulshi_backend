import { Test, TestingModule } from "@nestjs/testing";
import { PlatformViewsController } from "./views.controller";
import { ViewsService } from "../services/views.service";

describe("ViewsController", () => {
  let controller: PlatformViewsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlatformViewsController],
      providers: [ViewsService],
    }).compile();

    controller = module.get<PlatformViewsController>(PlatformViewsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
