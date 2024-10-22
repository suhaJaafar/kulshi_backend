import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOptionsRelations, Repository } from "typeorm";
import { CreatePhoneNumberDto } from "@app/dto/create-phone-number.dto";
import { UpdatePhoneNumberDto } from "@app/dto/update-phone-number.dto";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { getPaginationResult } from "@app/utils";
import { FindPhoneNumbersQueryDto } from "@app/dto/find-phone-numbers-query.dto";
import { PhoneDto } from "@app/dto/phone.dto";
import { UsersService } from "@app/services/users.service";
import { PhoneAcceptedDto } from "@app/dto/phone-accepted.dto";
import { VerifyOtpDto } from "@app/dto/verify-otp-dto";
import { MessagingService } from "@app/services/messaging.service";

@Injectable()
export class PhoneNumbersService {
  private readonly logger = new Logger(PhoneNumbersService.name);
  constructor(
    @InjectRepository(PhoneNumber)
    private readonly repo: Repository<PhoneNumber>,
    private readonly usersService: UsersService,
    private readonly messagingService: MessagingService,
  ) {}

  async create(
    creatPhoneNumberDto: CreatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phoneNumber = new PhoneNumber();
    phoneNumber.countryCode = creatPhoneNumberDto.countryCode;
    phoneNumber.phoneNumber = creatPhoneNumberDto.phoneNumber;

    return this.repo.save(phoneNumber);
  }

  async findAll(
    params: FindPhoneNumbersQueryDto = {},
  ): Promise<FindManyResponse<PhoneNumber>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<PhoneNumber>({
      repo: this.repo,
      params,
      queryFields: ["countryCode", "phoneNumber"],
    });

    return { data, total, offset, limit };
  }

  findOneById(id: number): Promise<PhoneNumber | null> {
    return this.repo.findOne({
      where: { id },
    });
  }

  findOneByPhoneNumber(
    phoneDto: PhoneDto,
    relations?: FindOptionsRelations<PhoneNumber>,
  ): Promise<PhoneNumber | null> {
    return this.repo.findOne({
      where: {
        // Remove leading zero from phone number
        phoneNumber: phoneDto.phoneNumber.replace(/^0+/, ""),
        countryCode: phoneDto.countryCode,
      },
      relations,
    });
  }

  exists(phoneDto: PhoneDto): Promise<boolean> {
    return this.repo.exists({
      where: {
        phoneNumber: phoneDto.phoneNumber,
        countryCode: phoneDto.countryCode,
      },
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
      throw new ConflictException("Phone number already exists");
    }

    try {
      const res = await this.messagingService.sendVerifyOtp(dto);
      if (res?.status !== "pending") throw new Error();
      return { sid: res.sid };
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Something went wrong");
    }
  }

  async verifyAndCreateOwnPhoneNumber(
    activeUser: ActiveUserData,
    dto: VerifyOtpDto,
  ) {
    try {
      const res = await this.messagingService.verifyOtp(dto);
      if (res?.status !== "approved") throw new Error();

      const phoneNumber = PhoneNumber.create({
        countryCode: dto.countryCode,
        phoneNumber: dto.phoneNumber,
        phoneVerified: new Date(),
      });

      return this.usersService.updateOwnPhone(activeUser, phoneNumber);
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async updateById(
    id: number,
    updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    const phoneNumber = await this.findOneById(id);
    if (!phoneNumber) throw new NotFoundException();

    const updatePhoneNumber = this.repo.merge(
      phoneNumber,
      updatePhoneNumberDto,
    );
    return this.repo.save(updatePhoneNumber);
  }

  async delete(id: number): Promise<void> {
    const phoneNumber = await this.findOneById(id);
    if (!phoneNumber) throw new NotFoundException();

    await this.repo.remove(phoneNumber);
    return;
  }

  async deleteOwn(activeUser: ActiveUserData): Promise<void> {
    const phoneNumber = await this.repo.findOne({
      where: { user: { id: activeUser.sub } },
    });
    if (!phoneNumber) throw new NotFoundException();

    await this.repo.remove(phoneNumber);
    return;
  }
}
