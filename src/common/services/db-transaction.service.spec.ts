import { Test, TestingModule } from "@nestjs/testing";
import { DbTransactionService } from "./db-transaction.service";

describe("DbTransactionService", () => {
  let service: DbTransactionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DbTransactionService],
    }).compile();

    service = module.get<DbTransactionService>(DbTransactionService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
