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

  //   async create(
  //     createOpeningHourDto: CreateOpeningHourDto,
  //     userId: string,
  //   ): Promise<OpeningHour> {
  //     const { shopId, ...openingHourData } = createOpeningHourDto;

  //     const shop = await this.shopRepository.findOne({ where: { id: shopId } });

  //     if (!shop) {
  //       throw new Error('Shop not found');
  //     }

  //     const user = await this.userRepository.findOne({ where: { id: userId } });
  //     if (!user) throw new NotFoundException();
  //     const openingHour = new OpeningHour();
  //     openingHour.shop = shop;
  //     openingHour.timeFrom = openingHourData.timeFrom;
  //     openingHour.timeTo = openingHourData.timeTo;
  //     openingHour.day = openingHourData.day;

  //     return this.openingHourRepository.save(openingHour);
  //   }

  //   async create(
  //     createOpeningHourDto: CreateOpeningHourDto,
  //     userId: string,
  //   ): Promise<OpeningHour> {
  //     const { shopId, ...openingHourData } = createOpeningHourDto;

  //     const shopOwner = await this.userRepository.findOne({
  //       where: { id: userId },
  //       relations: ['shop'],
  //     });

  //     if (!shopOwner || !shopOwner.shop) {
  //       throw new NotFoundException('Shop not found');
  //     }

  //     const { shop } = shopOwner;

  //     if (shop.id !== shopId) {
  //       throw new NotAcceptableException('Invalid shop ID');
  //     }

  //     const openingHour = new OpeningHour();
  //     openingHour.shop = shop;
  //     openingHour.timeFrom = openingHourData.timeFrom;
  //     openingHour.timeTo = openingHourData.timeTo;
  //     openingHour.day = openingHourData.day;

  //     return this.openingHourRepository.save(openingHour);
  //   }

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
          openingHour.timeFrom = openingHourData.timeFrom;
          openingHour.timeTo = openingHourData.timeTo;
          openingHour.day = openingHourData.day;

          createdOpeningHour = await queryRunner.manager.save(openingHour);

          return createdOpeningHour;
        },
      );
    } catch (error) {
      // Handle error and rollback transaction if necessary
      throw error;
    }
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
    return await this.dbTransactionService.runInTransaction(
      async (queryRunner) => {
        const openingHour = await this.openingHourRepository.findOne({
          where: { id },
          relations: ['shop'],
        });

        if (!openingHour) {
          throw new NotFoundException('Opening hour not found');
        }

        const updatedOpeningHour = this.openingHourRepository.merge(
          openingHour,
          updateOpeningHourDto,
        );

        return await queryRunner.manager.save(updatedOpeningHour);
      },
    );
  }

  async delete(id: number): Promise<void> {
    await this.openingHourRepository.delete(id);
  }
}
