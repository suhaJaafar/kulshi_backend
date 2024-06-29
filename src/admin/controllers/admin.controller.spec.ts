import { Test, TestingModule } from "@nestjs/testing";
import { AdminController } from "./admin.controller";
import { DbTransactionService } from "@app/services/db-transaction.service";

describe("AdminController", () => {
  let controller: AdminController;
  let dbTransactionService: DbTransactionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        {
          provide: DbTransactionService,
          useValue: {
            runInTransaction: jest.fn().mockResolvedValue({
              users: 10,
              shops: 5,
              shopRequests: 3,
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<AdminController>(AdminController);
    dbTransactionService =
      module.get<DbTransactionService>(DbTransactionService);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("facets", () => {
    it("should call runInTransaction and return the correct result", async () => {
      const result = await controller.facets();

      expect(dbTransactionService.runInTransaction).toHaveBeenCalled();
      expect(result).toEqual({
        users: 10,
        shops: 5,
        shopRequests: 3,
      });
    });
  });
});
