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
import { GeolocationDto } from "@app/dto/geolocation.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import { ValidationConstraint } from "@app/enums";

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

  async createShopLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: CreateGeolocationDto,
  ): Promise<GeolocationDto> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      relations: { location: true },
    });
    if (!shop) throw new NotFoundException();
    if (shop.location) throw new ConflictException();

    // Create a new Point using lat and lng
    const locationPoint: Point = {
      type: "Point",
      coordinates: [lng, lat],
    };

    shop.location = KulGeolocation.create({
      ...dto,
      point: locationPoint,
    });

    return this.dbTransactionService.runInTransaction(async (runner) => {
      const saved = await runner.manager.save(Shop, shop);
      return GeolocationDto.fromEntity(saved.location!);
    });
  }

  async updateShopLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: UpdateGeolocationDto,
  ): Promise<GeolocationDto> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      relations: { location: true },
      select: { id: true, location: { id: true } },
    });
    if (!shop) throw new NotFoundException();
    if (!shop.location) throw new NotFoundException();

    shop.location = { ...shop.location, ...dto };

    if (lat !== undefined || lng !== undefined) {
      if (lat !== undefined && lng !== undefined) {
        shop.location.point = {
          type: "Point",
          coordinates: [lng, lat],
        };
      } else {
        const message = "Both lat and lng are required.";
        const constraint = ValidationConstraint.IsRequired;
        throw new BadRequestException(
          GenericValidationError.errorFrom([
            { property: "lat", message, constraint },
            { property: "lng", message, constraint },
          ]),
        );
      }
    }
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const saved = await runner.manager.save(Shop, shop);
      return GeolocationDto.fromEntity(saved.location!);
    });
  }

  async createUserLocation(
    activeUser: ActiveUserData,
    dto: CreateGeolocationDto,
  ): Promise<GeolocationDto> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: { location: true },
      select: { id: true, location: { id: true } },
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
      point: locationPoint,
    });

    return this.dbTransactionService.runInTransaction(async (runner) => {
      const saved = await runner.manager.save(User, user);
      return GeolocationDto.fromEntity(saved.location!);
    });
  }

  async updateUserLocation(
    activeUser: ActiveUserData,
    { lat, lng, ...dto }: UpdateGeolocationDto,
  ): Promise<GeolocationDto> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new ForbiddenException();
    if (!user.location) throw new NotFoundException();

    user.location = { ...user.location, ...dto };

    // Update the coordinates using lat and lng
    if (lat !== undefined || lng !== undefined) {
      if (lat !== undefined && lng !== undefined) {
        user.location.point = {
          type: "Point",
          coordinates: [lng, lat],
        };
      } else {
        const message = "Both lat and lng are required.";
        const constraint = ValidationConstraint.IsRequired;
        throw new BadRequestException(
          GenericValidationError.errorFrom([
            { property: "lat", message, constraint },
            { property: "lng", message, constraint },
          ]),
        );
      }
    }

    return this.dbTransactionService.runInTransaction(async (runner) => {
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
