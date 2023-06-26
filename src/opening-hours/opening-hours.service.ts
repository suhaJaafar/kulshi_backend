import {
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { OpeningHour } from './entities/opening-hour.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';

@Injectable()
export class OpeningHoursService {
  constructor(
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(User)
    private readonly userRepository: Repository<Shop>,
  ) {}

  async create(
    createOpeningHourDto: CreateOpeningHourDto,
    userId: string,
  ): Promise<OpeningHour> {
    const { shopId, ...openingHourData } = createOpeningHourDto;

    const shop = await this.shopRepository.findOne({ where: { id: shopId } });

    if (!shop) {
      throw new Error('Shop not found');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    const openingHour = new OpeningHour();
    openingHour.shop = shop;
    openingHour.timeFrom = openingHourData.timeFrom;
    openingHour.timeTo = openingHourData.timeTo;
    openingHour.day = openingHourData.day;

    return this.openingHourRepository.save(openingHour);
  }

  async getAll(): Promise<OpeningHour[]> {
    return this.openingHourRepository.find();
  }

  async getById(id: number): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
    });

    if (!openingHour) {
      throw new Error('Opening hour not found');
    }

    return openingHour;
  }

  async update(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourDto,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
    });

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    if (updateOpeningHourDto.timeFrom !== undefined) {
      openingHour.timeFrom = updateOpeningHourDto.timeFrom;
    }

    if (updateOpeningHourDto.timeTo !== undefined) {
      openingHour.timeTo = updateOpeningHourDto.timeTo;
    }

    if (updateOpeningHourDto.day !== undefined) {
      openingHour.day = updateOpeningHourDto.day;
    }

    return this.openingHourRepository.save(openingHour);
  }

  async delete(id: number): Promise<void> {
    await this.openingHourRepository.delete(id);
  }
}
