import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GoogleAccount } from './entities/google-account.entity';
import { Repository } from 'typeorm';
import { CreateGoogleAccountDto } from './dto/create-google-account.dto';
import { UpdateGoogleAccountDto } from './dto/update-google-account.dto';
import { FindGoogleAccountsQueryDto } from './dto/find-google-accounts-query.dto';
import { getPaginationOptions } from '../../../common/utils/pagination.util';

@Injectable()
export class GoogleAccountsService {
  constructor(
    @InjectRepository(GoogleAccount)
    private readonly googleAccountRepo: Repository<GoogleAccount>,
  ) {}

  async findAll(
    params: FindGoogleAccountsQueryDto = {},
  ): Promise<FindManyResponse<GoogleAccount>> {
    const options = getPaginationOptions(params);
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await this.googleAccountRepo.findAndCount(options);
    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  async findOneById(
    id: string,
    relations?: string[],
  ): Promise<GoogleAccount | null> {
    return await this.googleAccountRepo.findOne({ where: { id }, relations });
  }

  async findOneByEmail(
    email: string,
    relations?: string[],
  ): Promise<GoogleAccount | null> {
    return this.googleAccountRepo.findOne({ where: { email }, relations });
  }

  async findOneByGoogleId(
    googleId: string,
    relations?: string[],
  ): Promise<GoogleAccount | null> {
    return await this.googleAccountRepo.findOne({
      where: { googleId },
      relations,
    });
  }

  create(
    createGoogleAccountDto: CreateGoogleAccountDto,
  ): Promise<GoogleAccount> {
    const newAccount = this.googleAccountRepo.create(createGoogleAccountDto);
    return this.googleAccountRepo.save(newAccount);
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
    return this.googleAccountRepo.save(updatedAccount);
  }

  async remove(id: string): Promise<void> {
    const existingAccount = await this.findOneById(id);
    if (!existingAccount) throw new NotFoundException();
    await this.googleAccountRepo.remove(existingAccount);
    return;
  }
}
