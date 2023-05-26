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

  findAll() {
    return this.phoneAccountRepo.find();
  }

  findOne(id: string) {
    return this.phoneAccountRepo.findOneBy({ id });
  }

  create(createPhoneAccountDto: CreatePhoneAccountDto) {
    return this.phoneAccountRepo.create(createPhoneAccountDto);
  }

  async update(id: string, updatePhoneAccountDto: UpdatePhoneAccountDto) {
    const account = await this.findOne(id);
    if (!account) throw new NotFoundException();
    const updatedAccount = this.phoneAccountRepo.merge(
      account,
      updatePhoneAccountDto,
    );
    return this.phoneAccountRepo.save(updatedAccount);
  }

  async remove(id: string) {
    const account = await this.findOne(id);
    if (!account) throw new NotFoundException();
    await this.phoneAccountRepo.delete(id);
    return;
  }
}
