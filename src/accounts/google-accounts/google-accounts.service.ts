import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GoogleAccount } from './entities/google-account.entity';
import { Repository } from 'typeorm';
import { CreateGoogleAccountDto } from './dto/create-google-account.dto';
import { UpdateGoogleAccountDto } from './dto/update-google-account.dto';

@Injectable()
export class GoogleAccountsService {
  constructor(
    @InjectRepository(GoogleAccount)
    private readonly googleAccountRepo: Repository<GoogleAccount>,
  ) {}

  async findAll() {
    return await this.googleAccountRepo.find();
  }

  async findOne(id: string) {
    return await this.googleAccountRepo.findOneBy({ id });
  }

  async findOneByProviderId(googleId: string) {
    return await this.googleAccountRepo.findOneBy({ googleId });
  }

  create(createGoogleAccountDto: CreateGoogleAccountDto) {
    const newAccount = this.googleAccountRepo.create(createGoogleAccountDto);
    return this.googleAccountRepo.save(newAccount);
  }

  async update(id: string, updateGoogleAccountDto: UpdateGoogleAccountDto) {
    const account = await this.findOne(id);
    if (!account) {
      throw new BadRequestException();
    }
    const updatedAccount = this.googleAccountRepo.merge(
      account,
      updateGoogleAccountDto,
    );
    return this.googleAccountRepo.save(updatedAccount);
  }

  async remove(id: string) {
    const account = await this.findOne(id);
    if (!account) {
      throw new BadRequestException();
    }
    return this.googleAccountRepo.remove(account);
  }
}
