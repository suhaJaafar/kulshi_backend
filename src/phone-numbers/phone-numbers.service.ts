import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import { PhoneNumber } from './entities/phone-number.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { FindPhoneNumbersQueryDto } from './dto/find-phone-numbers-query.dto';

@Injectable()
export class PhoneNumbersService {
  constructor(
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
  ) {}

  async create(
    creatPhoneNumberDto: CreatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phoneNumber = new PhoneNumber();
    phoneNumber.post_code = creatPhoneNumberDto.post_code;
    phoneNumber.phone_number = creatPhoneNumberDto.phone_number;

    return this.phoneNumberRepository.save(phoneNumber);
  }

  async findAll(
    params: FindPhoneNumbersQueryDto = {},
  ): Promise<FindManyResponse<PhoneNumber>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<PhoneNumber>(params);
    const [data, total] = await this.phoneNumberRepository.findAndCount(
      options,
    );

    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  async findOneById(id: number): Promise<PhoneNumber> {
    const phnoeNumber = await this.phoneNumberRepository.findOne({
      where: { id },
    });

    if (!phnoeNumber) {
      throw new NotFoundException('Phnoe Number not found');
    }

    return phnoeNumber;
  }

  async updateById(
    id: number,
    updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phnoeNumber = await this.findOneById(id);
    if (!phnoeNumber) throw new NotFoundException();
    const updatePhoneNumber = this.phoneNumberRepository.merge(
      phnoeNumber,
      updatePhoneNumberDto,
    );
    return this.phoneNumberRepository.save(updatePhoneNumber);
  }

  async delete(id: number): Promise<void> {
    const phnoeNumber = await this.findOneById(id);
    if (!phnoeNumber) throw new NotFoundException();
    await this.phoneNumberRepository.remove(phnoeNumber);
    return;
  }
}
