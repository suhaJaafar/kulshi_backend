import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FacebookAccount } from './entities/facebook-account.entity';
import { Repository } from 'typeorm';
import { getPaginationResult } from '../../../common/utils/pagination.util';
import { conflictBoundary } from '../../../common/utils/error-boundaries.util';
import { FindFacebookAccountsQueryDto } from './dto/find-facebook-accounts-query.dto';
import { CreateFacebookAccountDto } from './dto/create-facebook-account.dto';
import { UpdateFacebookAccountDto } from './dto/update-facebook-account.dto';

@Injectable()
export class FacebookAccountsService {
  private readonly logger = new Logger(FacebookAccountsService.name);

  constructor(
    @InjectRepository(FacebookAccount)
    private readonly facebookAccountRepo: Repository<FacebookAccount>,
  ) {}

  async findAll(
    params: FindFacebookAccountsQueryDto = {},
  ): Promise<FindManyResponse<FacebookAccount>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<FacebookAccount>({
      repo: this.facebookAccountRepo,
      params,
      queryFields: ['id', 'email', 'facebookId'],
    });

    return { data, total, offset, limit };
  }

  findOneById(
    id: string,
    relations?: string[],
  ): Promise<FacebookAccount | null> {
    return this.facebookAccountRepo.findOne({ where: { id }, relations });
  }

  findOneByFacebookId(
    facebookId: string,
    relations?: string[],
  ): Promise<FacebookAccount | null> {
    return this.facebookAccountRepo.findOne({
      where: { facebookId },
      relations,
    });
  }

  create(dto: CreateFacebookAccountDto): Promise<FacebookAccount> {
    const newAccount = FacebookAccount.create(dto);
    try {
      return this.facebookAccountRepo.save(newAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async update(
    id: string,
    dto: UpdateFacebookAccountDto,
  ): Promise<FacebookAccount> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    const updatedAccount = this.facebookAccountRepo.merge(existingAccount, dto);

    try {
      return this.facebookAccountRepo.save(updatedAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async remove(id: string): Promise<void> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    await this.facebookAccountRepo.remove(existingAccount);
    return;
  }
}
