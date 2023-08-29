import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PhoneAccount } from './entities/phone-account.entity';
import { Repository } from 'typeorm';
import { CreatePhoneAccountDto } from './dto/create-phone-account.dto';
import { UpdatePhoneAccountDto } from './dto/update-phone-account.dto';

@Injectable()
export class PhoneAccountsService {
  constructor(
    @InjectRepository(PhoneAccount)
    private readonly phoneAccountRepo: Repository<PhoneAccount>,
  ) {}

  findAll(): Promise<PhoneAccount[]> {
    return this.phoneAccountRepo.find();
  }

  findOneById(id: string): Promise<PhoneAccount | null> {
    return this.phoneAccountRepo.findOneBy({ id });
  }

  create(createPhoneAccountDto: CreatePhoneAccountDto): Promise<PhoneAccount> {
    const account = this.phoneAccountRepo.create(createPhoneAccountDto);
    return this.phoneAccountRepo.save(account);
  }

  async update(
    id: string,
    updatePhoneAccountDto: UpdatePhoneAccountDto,
  ): Promise<PhoneAccount> {
    const account = await this.findOneById(id);
    if (!account) throw new NotFoundException();
    const updatedAccount = this.phoneAccountRepo.merge(
      account,
      updatePhoneAccountDto,
    );
    return this.phoneAccountRepo.save(updatedAccount);
  }

  async remove(id: string): Promise<void> {
    const account = await this.findOneById(id);
    if (!account) throw new NotFoundException();
    await this.phoneAccountRepo.delete(id);
    return;
  }
}
