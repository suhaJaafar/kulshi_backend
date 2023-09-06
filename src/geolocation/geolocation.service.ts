import {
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
import { Repository } from 'typeorm';

@Injectable()
export class GeolocationService {
  constructor(
    @InjectRepository(KulGeolocation)
    private readonly locationRepo: Repository<KulGeolocation>,
    private readonly shopsService: ShopsService,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async updateLocationToShop(
    activeUser: ActiveUserData,
    dto: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub);
    if (!shop) throw new NotFoundException();

    if (shop.location) {
      shop.location = this.locationRepo.merge(shop.location, dto);
    } else {
      shop.location = KulGeolocation.create(dto);
    }

    return this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.save(shop);
      return shop.location!;
    });
  }

  async updateLocationToUser(
    activeUser: ActiveUserData,
    dto: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    if (user.location) {
      user.location = this.locationRepo.merge(user.location, dto);
    } else {
      user.location = KulGeolocation.create(dto);
    }

    return this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.save(user);
      return user.location!;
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
