import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AppleAccount } from "@app/entities/apple-account.entity";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { FindAppleAccountsQueryDto } from "@app/dto/find-apple-accounts-query.dto";
import { CreateAppleAccountDto } from "@app/dto/create-apple-account.dto";
import { UpdateAppleAccountDto } from "@app/dto/update-apple-account.dto";

@Injectable()
export class AppleAccountsService {
  private readonly logger = new Logger(AppleAccountsService.name);

  constructor(
    @InjectRepository(AppleAccount)
    private readonly appleAccountRepo: Repository<AppleAccount>,
  ) {}

  async findAll(
    params: FindAppleAccountsQueryDto = {},
  ): Promise<FindManyResponse<AppleAccount>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<AppleAccount>({
      repo: this.appleAccountRepo,
      params,
      queryFields: ["id", "email", "appleId"],
    });

    return { data, total, offset, limit };
  }

  findOneById(id: string, relations?: string[]): Promise<AppleAccount | null> {
    return this.appleAccountRepo.findOne({ where: { id }, relations });
  }

  findOneByAppleId(
    appleId: string,
    relations?: string[],
  ): Promise<AppleAccount | null> {
    return this.appleAccountRepo.findOne({
      where: { appleId },
      relations,
    });
  }

  create(dto: CreateAppleAccountDto): Promise<AppleAccount> {
    const newAccount = AppleAccount.create(dto);
    try {
      return this.appleAccountRepo.save(newAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async update(id: string, dto: UpdateAppleAccountDto): Promise<AppleAccount> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    const updatedAccount = this.appleAccountRepo.merge(existingAccount, dto);

    try {
      return this.appleAccountRepo.save(updatedAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async remove(id: string): Promise<void> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    await this.appleAccountRepo.remove(existingAccount);
    return;
  }
}
