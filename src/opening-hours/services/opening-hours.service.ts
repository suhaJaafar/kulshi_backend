import {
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
import { OpeningHourDto } from "@app/dto/opening-hour.dto";

@Injectable()
export class OpeningHoursService {
  constructor(
    @InjectRepository(OpeningHour)
    private readonly repo: Repository<OpeningHour>,
    private readonly shopsService: ShopsService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(dto: CreateOpeningHourDto, shop: Shop): Promise<OpeningHourDto> {
    const newOpeningHour = OpeningHour.create({
      ...dto,
      shop,
    });
    try {
      const saved = await this.repo.save(newOpeningHour);
      return OpeningHourDto.fromEntity(saved);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async createV2(
    dto: CreateOpeningHourV2Dto,
    shop: Shop,
  ): Promise<OpeningHourDto> {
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
      const saved = await this.repo.save(newOpeningHour);
      return OpeningHourDto.fromEntity(saved);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async createAsShopOwner(
    dto: CreateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException("Shop not found");

    return this.create(dto, shop);
  }

  async createAsShopOwnerV2(
    dto: CreateOpeningHourV2Dto,
    user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException("Shop not found");

    return this.createV2(dto, shop);
  }

  async update(
    id: number,
    changes: UpdateOpeningHourDto,
    userId?: string,
  ): Promise<OpeningHourDto> {
    let openingHour: OpeningHour | null;
    if (userId) {
      openingHour = await this.repo.findOne({
        where: {
          id,
          shop: { user: { id: userId } },
        },
      });
    } else {
      openingHour = await this.repo.findOne({
        where: { id },
        select: { id: true },
      });
    }

    if (!openingHour) {
      throw new NotFoundException("Opening hour not found");
    }

    const result = await this.repo.update({ id: openingHour.id }, changes);
    if (result.affected === 0) {
      throw new InternalServerErrorException("Update failed");
    }

    return this.repo.findOneOrFail({
      where: { id: openingHour.id },
      select: OpeningHourDto.Select,
    });
  }

  async updateOneAsShopOwner(
    id: number,
    updateOpeningHourDto: UpdateOpeningHourDto,
    user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    return this.update(id, updateOpeningHourDto, user.sub);
  }

  async updateOneAsShopOwnerV2(
    id: number,
    dto: UpdateOpeningHourV2Dto,
    user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    const openingHour = await this.repo.findOne({
      where: { id, shop: { user: { id: user.sub } } },
      select: { id: true },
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

    const result = await this.repo.update(
      { id },
      {
        day,
        openFrom,
        openTo,
      },
    );
    if (result.affected === 0) {
      throw new InternalServerErrorException("Update failed");
    }

    return this.repo.findOneOrFail({
      where: { id },
      select: OpeningHourDto.Select,
    });
  }

  async findOneAsShopOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<OpeningHourDto | null> {
    return this.repo.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
      select: OpeningHourDto.Select,
    });
  }

  async findAllByShopId(
    shopId: string,
    options: FindOneOptions<OpeningHourDto> = {},
  ): Promise<OpeningHourDto[]> {
    const openingHours = await this.repo.find({
      ...options,
      where: { ...options?.where, shop: { id: shopId } },
      select: OpeningHourDto.Select,
    });
    if (!openingHours) throw new NotFoundException();

    return openingHours;
  }

  async findAllByUserShop(
    user: ActiveUserData,
    options: FindOneOptions<OpeningHourDto> = {},
  ): Promise<OpeningHourDto[]> {
    const openingHours = await this.repo.find({
      ...options,
      where: { ...options?.where, shop: { user: { id: user.sub } } },
      select: OpeningHourDto.Select,
    });
    if (!openingHours) throw new NotFoundException();

    return openingHours;
  }

  async removeOneAsShopOwner(id: number, user: ActiveUserData): Promise<void> {
    const openingHour = await this.repo.findOne({
      where: { id, shop: { user: { id: user.sub } } },
      select: { id: true },
    });
    if (!openingHour) throw new NotFoundException();

    await this.repo.remove(openingHour);
  }
}
