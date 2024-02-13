import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Point, Repository } from "typeorm";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { CreateGeolocationDto } from "@app/dto/create-geolocation.dto";
import { ShopsService } from "@app/services/shops.service";
import { UsersService } from "@app/services/users.service";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { UpdateGeolocationDto } from "@app/dto/update-geolocation.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";

@Injectable()
export class GeolocationService {
  constructor(
    @InjectRepository(KulGeolocation)
    private readonly locationRepo: Repository<KulGeolocation>,
    private readonly shopsService: ShopsService,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async createShopLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      loadEagerRelations: false,
      relations: ["location"],
    });
    if (!shop) throw new NotFoundException();
    if (shop.location) throw new ConflictException();

    // Create a new Point using lat and lng
    const locationPoint: Point = {
      type: "Point",
      coordinates: [lat, lng],
    };

    shop.location = KulGeolocation.create({
      ...dto,
      coordinates: locationPoint,
    });

    return this.dbTransactionService.runInTransaction(async (runner) => {
      const updatedShop = await runner.manager.save(Shop, shop);
      return updatedShop.location!;
    });
  }

  async updateShopLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: UpdateGeolocationDto,
  ): Promise<KulGeolocation> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub);
    if (!shop) throw new NotFoundException();
    if (!shop.location) throw new NotFoundException();
    shop.location = { ...shop.location, ...dto };
    if (lat !== undefined || lng !== undefined) {
      if (lat !== undefined && lng !== undefined) {
        shop.location.coordinates = {
          type: "Point",
          coordinates: [lng, lat],
        };
      } else {
        throw new BadRequestException("Both lat and lng are required.");
      }
    }
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const updatedShop = await runner.manager.save(Shop, shop);
      return updatedShop.location!;
    });
  }

  async createUserLocation(
    activeUser: ActiveUserData,
    dto: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      loadEagerRelations: false,
      relations: ["location"],
    });
    if (!user) throw new ForbiddenException();
    if (user.location) throw new ConflictException();

    // Create a new Point using lat and lng
    const locationPoint: Point = {
      type: "Point",
      coordinates: [dto.lng, dto.lat],
    };
    // Set the Point in the user's location
    user.location = KulGeolocation.create({
      ...dto,
      coordinates: locationPoint,
    });

    return this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.save(User, user);
      return user.location!;
    });
  }

  async updateUserLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: UpdateGeolocationDto,
  ): Promise<KulGeolocation> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new ForbiddenException();
    if (!user.location) throw new NotFoundException();
    user.location = { ...user.location, ...dto };
    // Update the coordinates using lat and lng
    if (lat !== undefined || lng !== undefined) {
      if (lat !== undefined && lng !== undefined) {
        user.location.coordinates = {
          type: "Point",
          coordinates: [lng, lat],
        };
      } else {
        throw new BadRequestException("Both lat and lng are required.");
      }
    }

    return this.dbTransactionService.runInTransaction(async (runner) => {
      const updatedUser = await runner.manager.save(User, user);
      return updatedUser.location!;
    });
  }

  async deleteShopGeolocation(activeUser: ActiveUserData): Promise<void> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub);
    if (!shop) throw new NotAcceptableException();
    if (!shop.location) throw new NotFoundException();

    await this.locationRepo.remove(shop.location);
    return;
  }

  async deleteUserGeolocation(activeUser: ActiveUserData): Promise<void> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new NotAcceptableException();
    if (!user.location) throw new NotFoundException();

    await this.locationRepo.remove(user.location);
    return;
  }
}
