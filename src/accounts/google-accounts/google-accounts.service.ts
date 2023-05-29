import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findAll(): Promise<GoogleAccount[]> {
    return await this.googleAccountRepo.find();
  }

  async findOneById(id: string): Promise<GoogleAccount | null> {
    return await this.googleAccountRepo.findOneBy({ id });
  }

  async findOneByEmail(email: string): Promise<GoogleAccount | null> {
    return this.googleAccountRepo.findOneBy({ email });
  }

  async findOneByGoogleId(googleId: string): Promise<GoogleAccount | null> {
    return await this.googleAccountRepo.findOneBy({ googleId });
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
