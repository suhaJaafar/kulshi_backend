import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, Repository } from "typeorm";
import {
  CreateOpeningHourDto,
  CreateOpeningHourV2Dto,
} from "@app/dto/create-opening-hour.dto";
import {
  UpdateOpeningHourDto,
  UpdateOpeningHourV2Dto,
} from "@app/dto/update-opening-hour.dto";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { Shop } from "@app/entities/shop.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ShopsService } from "@app/services/shops.service";
import { conflictBoundary } from "@app/utils";
import { getTimeZoneTime } from "../../common/utils/date.util";

@Injectable()
export class OpeningHoursService {
  constructor(
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
    private readonly shopsService: ShopsService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(dto: CreateOpeningHourDto, shop: Shop): Promise<OpeningHour> {
    const newOpeningHour = OpeningHour.create({
      ...dto,
      shop,
    });
    try {
      return await this.openingHourRepository.save(newOpeningHour);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async createV2(
    dto: CreateOpeningHourV2Dto,
    shop: Shop,
  ): Promise<OpeningHour> {
    const { day, openFrom: openFromTime, openTo: openToTime } = dto;
    const [fromHours, fromMinutes] = openFromTime.split(":").map(Number);
    const openFrom = getTimeZoneTime("Asia/Baghdad", fromHours, fromMinutes);

    const [toHours, toMinutes] = openToTime.split(":").map(Number);
    const openTo = getTimeZoneTime("Asia/Baghdad", toHours, toMinutes);

    const newOpeningHour = OpeningHour.create({
      day,
      openFrom,
      openTo,
      shop,
    });
    try {
      return await this.openingHourRepository.save(newOpeningHour);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async createAsShopOwner(
    dto: CreateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException("Shop not found");

    return this.create(dto, shop);
  }

  async createAsShopOwnerV2(
    dto: CreateOpeningHourV2Dto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException("Shop not found");

    return this.createV2(dto, shop);
  }

  async updateById(
    id: number,
    { ...updateOpeningHourDto }: UpdateOpeningHourDto,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      where: { id },
    });

    if (!Object.values(updateOpeningHourDto).length) {
      throw new BadRequestException("No data provided");
    }

    if (!openingHour) {
      throw new NotFoundException("Opening hour not found");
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

  async updateOneAsShopOwner(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const openingHour = await this.findOneAsShopOwner(id, user, {
      relations: ["shop"],
    });
    if (!openingHour) throw new NotFoundException();

    return this.updateById(id, updateOpeningHourDto);
  }

  async updateOneAsShopOwnerV2(
    id: number,
    dto: UpdateOpeningHourV2Dto,
    user: ActiveUserData,
  ): Promise<OpeningHour> {
    const openingHour = await this.findOneAsShopOwner(id, user, {
      relations: ["shop"],
    });
    if (!openingHour) throw new NotFoundException();

    const { day, openFrom: openFromTime, openTo: openToTime } = dto;
    let openFrom: Date | undefined = undefined;
    if (openFromTime) {
      const [hours, minutes] = openFromTime.split(":").map(Number);
      openFrom = getTimeZoneTime("Asia/Baghdad", hours, minutes);
    }

    let openTo: Date | undefined = undefined;
    if (openToTime) {
      const [hours, minutes] = openToTime.split(":").map(Number);
      openTo = getTimeZoneTime("Asia/Baghdad", hours, minutes);
    }

    return this.updateById(id, {
      day,
      openFrom,
      openTo,
    });
  }

  async findOne(
    id: number,
    options: FindOneOptions<OpeningHour> = {},
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHourRepository.findOne({
      ...options,
      where: { ...options.where, id },
    });

    if (!openingHour) {
      throw new Error("Opening hour not found");
    }

    return openingHour;
  }

  async findOneAsShopOwner(
    id: number,
    user: ActiveUserData,
    options?: FindOneOptions<OpeningHour>,
  ): Promise<OpeningHour | null> {
    return this.openingHourRepository.findOne({
      ...options,
      where: {
        ...options?.where,
        id,
        shop: { user: { id: user.sub } },
      },
    });
  }

  async findAllByShopId(
    shopId: string,
    options: FindOneOptions<OpeningHour> = {},
  ): Promise<OpeningHour[]> {
    const openingHours = await this.openingHourRepository.find({
      ...options,
      where: { ...options?.where, shop: { id: shopId } },
    });
    if (!openingHours) throw new NotFoundException();

    return openingHours;
  }

  async removeOneById(id: number): Promise<void> {
    const openingHour = await this.findOne(id);
    if (!openingHour) throw new NotFoundException();

    await this.openingHourRepository.remove(openingHour);
    return;
  }

  async removeOneAsShopOwner(id: number, user: ActiveUserData): Promise<void> {
    const openingHour = await this.findOneAsShopOwner(id, user);
    if (!openingHour) throw new NotFoundException();

    await this.openingHourRepository.remove(openingHour);
    return;
  }
}
