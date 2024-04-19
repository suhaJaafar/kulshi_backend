import {
  ForbiddenException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Point, Repository } from "typeorm";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { UpdateGeolocationDto } from "@app/dto/update-geolocation.dto";
import { ShopsService } from "@app/services/shops.service";
import { UsersService } from "@app/services/users.service";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { GeolocationDto } from "@app/dto/geolocation.dto";

@Injectable()
export class GeolocationService {
  constructor(
    @InjectRepository(KulGeolocation)
    private readonly repo: Repository<KulGeolocation>,
    private readonly shopsService: ShopsService,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async getOwnShopLocation(user: ActiveUserData): Promise<GeolocationDto> {
    const location = await this.repo.findOne({
      where: { shop: { user: { id: user.sub } } },
      select: GeolocationDto.Select,
    });
    if (!location) throw new NotFoundException();
    return GeolocationDto.fromEntity(location);
  }

  async updateShopLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: UpdateGeolocationDto,
  ): Promise<GeolocationDto> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      relations: { location: true },
    });
    if (!shop) throw new ForbiddenException();

    return this.dbTransactionService.runInTransaction(async (runner) => {
      // Create a new Point using lat and lng
      const locationPoint: Point = {
        type: "Point",
        coordinates: [lng, lat],
      };

      // If location exists, update it, otherwise create a new one
      if (shop.location) {
        shop.location = {
          ...dto,
          point: locationPoint,
          id: shop.location.id,
          createdAt: shop.location.createdAt,
          updatedAt: new Date(),
        };
      } else {
        shop.location = KulGeolocation.create({
          ...dto,
          point: locationPoint,
        });
      }

      const saved = await runner.manager.save(Shop, shop);
      return GeolocationDto.fromEntity(saved.location!);
    });
  }

  async updateUserLocation(
    activeUser: ActiveUserData,
    dto: UpdateGeolocationDto,
  ): Promise<GeolocationDto> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: { location: true },
      select: { id: true, location: { id: true } },
    });
    if (!user) throw new ForbiddenException();

    return this.dbTransactionService.runInTransaction(async (runner) => {
      // Create a new Point using lat and lng
      const locationPoint: Point = {
        type: "Point",
        coordinates: [dto.lng, dto.lat],
      };
      // If location exists, update it, otherwise create a new one
      if (user.location) {
        user.location = {
          ...dto,
          point: locationPoint,
          id: user.location.id,
          createdAt: user.location.createdAt,
          updatedAt: new Date(),
        };
      } else {
        user.location = KulGeolocation.create({
          ...dto,
          point: locationPoint,
        });
      }

      const saved = await runner.manager.save(User, user);
      return GeolocationDto.fromEntity(saved.location!);
    });
  }

  async deleteShopGeolocation(activeUser: ActiveUserData): Promise<void> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      relations: { location: true },
      select: { id: true, location: { id: true } },
    });
    if (!shop) throw new NotAcceptableException();
    if (!shop.location) throw new NotFoundException();

    await this.repo.remove(shop.location);
    return;
  }

  async deleteUserGeolocation(activeUser: ActiveUserData): Promise<void> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: { location: true },
      select: { id: true, location: { id: true } },
    });
    if (!user) throw new NotAcceptableException();
    if (!user.location) throw new NotFoundException();

    await this.repo.remove(user.location);
    return;
  }
}
