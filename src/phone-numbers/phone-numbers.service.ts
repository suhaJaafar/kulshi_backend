import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import { PhoneNumber } from './entities/phone-number.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getPaginationResult } from '../common/utils/pagination.util';
import { FindPhoneNumbersQueryDto } from './dto/find-phone-numbers-query.dto';
import { PhoneDto } from '../iam/authentication/phone/dto/phone.dto';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { UsersService } from '../users/users.service';
import { OtpService } from '../iam/identity/otp.service';
import { PhoneAcceptedDto } from '../iam/authentication/phone/dto/phone-accepted.dto';
import { VerifyOtpDto } from '../iam/authentication/phone/dto/verify-otp-dto';

@Injectable()
export class PhoneNumbersService {
  private readonly logger = new Logger(PhoneNumbersService.name);
  constructor(
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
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

    const [data, total] = await getPaginationResult<PhoneNumber>({
      repo: this.phoneNumberRepository,
      params,
      queryFields: ['countryCode', 'phoneNumber'],
    });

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

  async updateOwnPhone(
    activeUser: ActiveUserData,
    dto: PhoneDto,
  ): Promise<PhoneAcceptedDto> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    const existingPhoneNumber = await this.findOneByPhoneNumber(dto);
    if (existingPhoneNumber) {
      throw new ConflictException('Phone number already exists');
    }

    try {
      const res = await this.otpService.sendVerifyOtp(dto);
      if (res?.status !== 'pending') throw new Error();
      return { sid: res.sid };
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async verifyAndCreateOwnPhoneNumber(
    activeUser: ActiveUserData,
    dto: VerifyOtpDto,
  ) {
    const res = await this.otpService.verifyOtp(dto);
    if (res?.status !== 'approved') throw new Error();

    const phoneNumber = PhoneNumber.create({
      countryCode: dto.countryCode,
      phoneNumber: dto.phoneNumber,
      phoneVerified: new Date(),
    });

    return this.usersService.updateOwnPhone(activeUser, phoneNumber);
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

  async deleteOwn(activeUser: ActiveUserData): Promise<void> {
    const phoneNumber = await this.phoneNumberRepository.findOne({
      where: { user: { id: activeUser.sub } },
    });
    if (!phoneNumber) throw new NotFoundException();

    await this.phoneNumberRepository.remove(phoneNumber);
    return;
  }
}
