import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import { PhoneNumber } from './entities/phone-number.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class PhoneNumbersService {
  constructor(
    @InjectRepository(PhoneNumber)
    private readonly phnoeNumberRepository: Repository<PhoneNumber>,
  ) {}

  async create(
    creatPhoneNumberDto: CreatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phoneNumber = new PhoneNumber();
    phoneNumber.post_code = creatPhoneNumberDto.post_code;
    phoneNumber.phone_number = creatPhoneNumberDto.phone_number;

    return this.phnoeNumberRepository.save(phoneNumber);
  }

  async findAll(): Promise<PhoneNumber[]> {
    return this.phnoeNumberRepository.find();
  }

  async findOneById(id: number): Promise<PhoneNumber> {
    const phnoeNumber = await this.phnoeNumberRepository.findOne({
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
    const updatePhoneNumber = this.phnoeNumberRepository.merge(
      phnoeNumber,
      updatePhoneNumberDto,
    );
    return this.phnoeNumberRepository.save(updatePhoneNumber);
  }

  remove(id: number) {
    return `This action removes a #${id} phnoe number`;
  }

  async deletePhnoeNumber(id: number): Promise<void> {
    const phnoeNumber = await this.findOneById(id);
    if (!phnoeNumber) throw new NotFoundException();
    await this.phnoeNumberRepository.remove(phnoeNumber);
    return;
  }
}
