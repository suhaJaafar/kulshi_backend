import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { OpeningHour } from './entities/opening-hour.entity';
import { Shop } from '../shops/entities/shop.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DbTransactionService } from '../common/services/db-transaction';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { UsersService } from '../users/users.service';
import { ShopsService } from '../shops/shops.service';
import { FindOpeningHoursQueryDto } from './dto/find-opening-hours-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';

@Injectable()
export class OpeningHoursService {
  constructor(
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
    private readonly usersService: UsersService,
    private readonly shopsService: ShopsService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async createOpeningHour(
    createOpeningHourDto: CreateOpeningHourDto,
    shop: Shop,
  ): Promise<OpeningHour> {
    const { ...rest } = createOpeningHourDto;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const newOpeningHour = OpeningHour.create({
            ...rest,
            shop,
          });

          // Save everything
          return await queryRunner.manager.save(newOpeningHour);
        },
      );
    } catch (error) {
      throw error;
    }
  }

  async createOpeningHourByUser(
    createOpeningHourDto: CreateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (!shopOwner?.shop) throw new NotFoundException('Shop not found');
    return this.createOpeningHour(createOpeningHourDto, shopOwner.shop);
  }

  async createOpeningHourAsAdmin(
    createOpeningHourDto: CreateOpeningHourDto,
  ): Promise<OpeningHour> {
    const shop = await this.shopsService.findOneById(
      createOpeningHourDto.shopId,
    );
    return this.createOpeningHour(createOpeningHourDto, shop);
  }

  async updateById(
    id: number,
    { ...updateOpeningHourDto }: UpdateOpeningHourDto,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
    });

    if (!Object.values(updateOpeningHourDto).length) {
      throw new BadRequestException('No data provided');
    }

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        const updatedOpeningHour = this.openingHourRepository.merge(
          openingHour,
          updateOpeningHourDto,
        );

        return queryRunner.manager.save(updatedOpeningHour);
      })
      .catch(async (err) => {
        throw err;
      });
  }

  async updateByShopOwner(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const openingHour = await this.findOne(id, { relations: ['shop'] });
    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }

    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });

    if (openingHour.shop.id !== shopOwner?.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    if (!shopOwner.shop) throw new NotFoundException('Shop not found');

    return this.updateById(id, updateOpeningHourDto);
  }

  async findAll(
    params: FindOpeningHoursQueryDto = {},
  ): Promise<FindManyResponse<OpeningHour>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<OpeningHour>(params);
    options.relations = ['image'];
    const [data, total] = await this.openingHourRepository.findAndCount(
      options,
    );

    options.skip = offset;
    options.take = limit;

    return { data, total, offset, limit };
  }

  async findOne(
    id: number,
    options: FindOneOptions<OpeningHour> = {},
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
      ...options,
    });

    if (!openingHour) {
      throw new Error('Opening hour not found');
    }

    return openingHour;
  }

  async findAllByShopId(
    shopId: string,
    options: FindOneOptions<OpeningHour> = {},
  ): Promise<OpeningHour[]> {
    const openingHour = await this.openingHourRepository.find({
      where: { shop: { id: shopId } },
      ...options,
    });

    if (!openingHour) {
      throw new Error('Opening hour not found');
    }

    return openingHour;
  }

  async removeOpeningHourById(id: number): Promise<void> {
    const openingHour = await this.findOne(id, {
      relations: ['shop'],
    });

    if (!openingHour) {
      throw new NotFoundException('Opening hour not found');
    }
    await this.openingHourRepository.delete(id);
  }

  async removeOpeningHourByIdAndOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const openingHour = await this.findOne(id, {
      relations: ['shop'],
    });

    const openingHourOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (openingHour.shop.id !== openingHourOwner?.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    return this.removeOpeningHourById(id);
  }
}
