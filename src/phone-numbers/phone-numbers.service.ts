import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import { PhoneNumber } from './entities/phone-number.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { FindPhoneNumbersQueryDto } from './dto/find-phone-numbers-query.dto';
import { PhoneDto } from '../iam/authentication/phone/dto/phone.dto';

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
    phoneNumber.countryCode = creatPhoneNumberDto.countryCode;
    phoneNumber.phoneNumber = creatPhoneNumberDto.phoneNumber;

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

  findOneById(id: number): Promise<PhoneNumber | null> {
    return this.phoneNumberRepository.findOne({
      where: { id },
    });
  }

  findOneByPhoneNumber(
    phoneDto: PhoneDto,
    relations?: string[],
  ): Promise<PhoneNumber | null> {
    return this.phoneNumberRepository.findOne({
      where: {
        phoneNumber: phoneDto.phoneNumber,
        countryCode: phoneDto.countryCode,
      },
      relations,
    });
  }

  async updateById(
    id: number,
    updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phoneNumber = await this.findOneById(id);
    if (!phoneNumber) throw new NotFoundException();

    const updatePhoneNumber = this.phoneNumberRepository.merge(
      phoneNumber,
      updatePhoneNumberDto,
    );
    return this.phoneNumberRepository.save(updatePhoneNumber);
  }

  async delete(id: number): Promise<void> {
    const phoneNumber = await this.findOneById(id);
    if (!phoneNumber) throw new NotFoundException();

    await this.phoneNumberRepository.remove(phoneNumber);
    return;
  }
}
