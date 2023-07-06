import {
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import {
  UpdateOpeningHourDto,
  UpdateOpeningHourByIdDto,
} from './dto/update-opening-hour.dto';
import { OpeningHour } from './entities/opening-hour.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Injectable()
export class OpeningHoursService {
  constructor(
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(
    createOpeningHourDto: CreateOpeningHourDto,
    userId: string,
  ): Promise<OpeningHour> {
    const { shopId, ...openingHourData } = createOpeningHourDto;

    let createdOpeningHour: OpeningHour;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const shopOwner = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['shop'],
          });

          if (!shopOwner || !shopOwner.shop) {
            throw new NotFoundException('Shop not found');
          }

          const { shop } = shopOwner;

          if (shop.id !== shopId) {
            throw new NotAcceptableException('Invalid shop ID');
          }

          const openingHour = new OpeningHour();
          openingHour.shop = shop;
          openingHour.openFrom = openingHourData.openFrom;
          openingHour.openTo = openingHourData.openTo;
          openingHour.day = openingHourData.day;

          createdOpeningHour = await queryRunner.manager.save(openingHour);

          return createdOpeningHour;
        },
      );
    } catch (error) {
      throw error;
    }
  }

  async updateByShop(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourDto,
    userId: string,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
      relations: ['shop'],
    });

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    const shopOwner = await this.shopRepository.findOne({
      where: { id: openingHour.shop.id },
      relations: ['user'],
    });

    if (!shopOwner || shopOwner.user.id !== userId) {
      throw new NotAcceptableException('Unauthorized to update opening hour');
    }

    const updatedOpeningHour = this.openingHourRepository.merge(
      openingHour,
      updateOpeningHourDto,
    );

    return await this.openingHourRepository.save(updatedOpeningHour);
  }

  async updateById(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourByIdDto,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
    });

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    const updatedOpeningHour = this.openingHourRepository.merge(
      openingHour,
      updateOpeningHourDto,
    );

    return await this.openingHourRepository.save(updatedOpeningHour);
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

  async delete(id: number, userId: string): Promise<void> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
      relations: ['shop'],
    });

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    const shopOwner = await this.shopRepository.findOne({
      where: { id: openingHour.shop.id },
      relations: ['user'],
    });

    if (!shopOwner || shopOwner.user.id !== userId) {
      throw new NotAcceptableException('Unauthorized to delete opening hour');
    }

    await this.openingHourRepository.delete(id);
  }
}
