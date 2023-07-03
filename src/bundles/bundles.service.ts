import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateBundleDto } from './dto/create-bundle.dto';
import { UpdateBundleDto } from './dto/update-bundle.dto';
import { Bundle } from './entities/bundle.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { Shop } from 'src/shops/entities/shop.entity';
import { Service } from 'src/services/entities/service.entity';
import { Unit } from 'src/units/entities/unit.entity';
import { User } from 'src/users/entities/user.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { UserRole } from 'src/users/enums';

@Injectable()
export class BundlesService {
  constructor(
    @InjectRepository(Bundle)
    private readonly bundleRepository: Repository<Bundle>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(Unit)
    private readonly unitRepository: Repository<Unit>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(
    createBundleDto: CreateBundleDto,
    user: ActiveUserData,
  ): Promise<Bundle> {
    const { unitId, shopId, serviceIds, ...rest } = createBundleDto;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          // Create bundle
          const newBundle = this.bundleRepository.create(rest);

          // Get unit
          const unit = await this.unitRepository.findOne({
            where: { id: unitId },
          });
          if (!unit) {
            throw new NotFoundException('Unit not found');
          }
          newBundle.unit = unit;

          // Get shop
          let shop: Shop | undefined;
          if (user.roles.includes(UserRole.SHOP)) {
            const shopOwner = await this.userRepository.findOne({
              where: { id: user.sub },
              relations: ['shop'],
            });

            if (!shopOwner || !shopOwner.shop) {
              throw new NotFoundException('Shop not found');
            }
            shop = shopOwner.shop;
          } else if (user.roles.includes(UserRole.ADMIN)) {
            shop =
              (await this.shopRepository.findOne({
                where: { id: String(shopId) },
              })) ?? undefined;

            if (!shop) {
              throw new NotFoundException('Shop not found');
            }
          } else {
            throw new UnauthorizedException('Unauthorized');
          }
          newBundle.shop = shop;

          // Get services
          const services = await this.serviceRepository.findByIds(serviceIds);
          if (services.length !== serviceIds.length) {
            throw new NotFoundException('Invalid service(s)');
          }
          newBundle.services = services;

          // Save everything
          return await queryRunner.manager.save(newBundle);
        },
      );
    } catch (err) {
      const pgUniqueViolationCode = '23505';
      if (err.code === pgUniqueViolationCode) {
        throw new ConflictException();
      }

      throw new InternalServerErrorException();
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} bundle`;
  }

  remove(id: number) {
    return `This action removes a #${id} bundle`;
  }
}
