import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GoogleAccount } from './entities/google-account.entity';
import { Repository } from 'typeorm';
import { CreateGoogleAccountDto } from './dto/create-google-account.dto';
import { UpdateGoogleAccountDto } from './dto/update-google-account.dto';
import { FindGoogleAccountsQueryDto } from './dto/find-google-accounts-query.dto';
import { getPaginationResult } from '../../../common/utils/pagination.util';
import { conflictBoundary } from '../../../common/utils/error-boundaries.util';

@Injectable()
export class GoogleAccountsService {
  private readonly logger = new Logger(GoogleAccountsService.name);
  constructor(
    @InjectRepository(GoogleAccount)
    private readonly googleAccountRepo: Repository<GoogleAccount>,
  ) {}

  async findAll(
    params: FindGoogleAccountsQueryDto = {},
  ): Promise<FindManyResponse<GoogleAccount>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<GoogleAccount>({
      repo: this.googleAccountRepo,
      params,
      queryFields: ['id', 'email', 'googleId'],
    });
    // const options = getPaginationOptions(params);
    // const [data, total] = await this.googleAccountRepo.findAndCount(options);
    //
    // options.skip = offset;
    // options.take = limit;

    return { data, total, offset, limit };
  }

  findOneById(id: string, relations?: string[]): Promise<GoogleAccount | null> {
    return this.googleAccountRepo.findOne({ where: { id }, relations });
  }

  findOneByGoogleId(
    googleId: string,
    relations?: string[],
  ): Promise<GoogleAccount | null> {
    return this.googleAccountRepo.findOne({
      where: { googleId },
      relations,
    });
  }

  create(
    createGoogleAccountDto: CreateGoogleAccountDto,
  ): Promise<GoogleAccount> {
    const newAccount = GoogleAccount.create(createGoogleAccountDto);
    try {
      return this.googleAccountRepo.save(newAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async update(
    id: string,
    updateGoogleAccountDto: UpdateGoogleAccountDto,
  ): Promise<GoogleAccount> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    const updatedAccount = this.googleAccountRepo.merge(
      existingAccount,
      updateGoogleAccountDto,
    );

    try {
      return this.googleAccountRepo.save(updatedAccount);
    } catch (error) {
      conflictBoundary(error);
      this.logger.error(error);
      throw new InternalServerErrorException();
    }
  }

  async remove(id: string): Promise<void> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();

    await this.googleAccountRepo.remove(existingAccount);
    return;
  }
}
