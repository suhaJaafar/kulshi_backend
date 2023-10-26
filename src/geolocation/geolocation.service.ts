import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { CreateGeolocationDto } from './dto/create-geolocation.dto';
import { ShopsService } from '../shops/shops.service';
import { UsersService } from '../users/users.service';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { DbTransactionService } from '../common/services/db-transaction';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Point } from 'typeorm';
import { Shop } from '../shops/entities/shop.entity';
import { User } from '../users/entities/user.entity';
import { UpdateGeolocationDto } from './dto/update-geolocation.dto';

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
    dto: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      loadEagerRelations: false,
      relations: ['location'],
    });
    if (!shop) throw new NotFoundException();
    if (shop.location) throw new ConflictException();

    // Create a new Point using lat and lng
    const locationPoint: Point = {
      type: 'Point',
      coordinates: [dto.lng, dto.lat],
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
    dto: UpdateGeolocationDto,
  ): Promise<KulGeolocation> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      loadEagerRelations: false,
      relations: ['location'],
    });
    if (!shop) throw new NotFoundException();
    if (!shop.location) throw new NotFoundException();

    // Update the coordinates using lat and lng
    if (dto.lat !== undefined && dto.lng !== undefined) {
      shop.location.coordinates = {
        type: 'Point',
        coordinates: [dto.lng, dto.lat],
      };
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
      relations: ['location'],
    });
    if (!user) throw new ForbiddenException();
    if (user.location) throw new ConflictException();

    // Create a new Point using lat and lng
    const locationPoint: Point = {
      type: 'Point',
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
    dto: UpdateGeolocationDto,
  ): Promise<KulGeolocation> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new ForbiddenException();
    if (!user.location) throw new NotFoundException();

    // Update the coordinates using lat and lng
    if (dto.lat !== undefined && dto.lng !== undefined) {
      user.location.coordinates = {
        type: 'Point',
        coordinates: [dto.lng, dto.lat],
      };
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
