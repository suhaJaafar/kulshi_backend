import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateBundleDto } from './dto/create-bundle.dto';
import { UpdateBundleDto } from './dto/update-bundle.dto';
import { Bundle } from './entities/bundle.entity';
import { FindOneOptions, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { Shop } from 'src/shops/entities/shop.entity';
import { Service } from 'src/services/entities/service.entity';
import { Unit } from 'src/units/entities/unit.entity';
import { User } from 'src/users/entities/user.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { getPaginationOptions } from 'src/common/utils/pagination.util';

@Injectable()
export class BundlesService {
  constructor(
    @InjectRepository(Bundle)
    private readonly bundleRepository: Repository<Bundle>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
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
    const { servicesIds, ...rest } = createBundleDto;

    return await this.dbTransactionService.runInTransaction(
      async (queryRunner) => {
        const unitRepo = queryRunner.manager.getRepository(Unit);
        // Get unit
        const unit = await unitRepo.findOne({
          where: { id: createBundleDto.unitId },
        });
        if (!unit) {
          throw new BadRequestException('Unit not found');
        }

        // Get shop
        const shopOwner = await this.userRepository.findOne({
          where: { id: user.sub },
          relations: ['shop'],
        });

        if (!shopOwner?.shop) {
          throw new NotFoundException('Shop not found');
        }
        const shop = shopOwner.shop;

        // Get services
        const services = await this.serviceRepository.find({
          where: {
            id: In(servicesIds),
            shop: {
              id: shop.id,
            },
          },
        });
        if (services.length !== servicesIds.length) {
          throw new BadRequestException('Invalid service(s)');
        }

        // Create bundle
        const newBundle = Bundle.create({
          ...rest,
          unit,
          shop,
          services,
        });

        // Save everything
        return await queryRunner.manager.save(newBundle);
      },
    );
  }

  async update(
    id: number,
    { unitId, servicesIds, ...updateBundleDto }: UpdateBundleDto,
    userId: string,
  ): Promise<Bundle> {
    return await this.dbTransactionService.runInTransaction(
      async (queryRunner) => {
        const unitRepo = queryRunner.manager.getRepository(Unit);
        const userRepo = queryRunner.manager.getRepository(User);
        // Get bundle by ID
        const bundle = await this.findOneById(id);
        // Get shop
        const shopOwner = await userRepo.findOne({
          where: { id: userId },
          relations: ['shop'],
        });

        const shopId = shopOwner?.shop?.id;
        const bundleShopId = bundle.shop?.id;
        // Check
        if (!shopId || shopId !== bundleShopId) {
          throw new UnauthorizedException('Unauthorized to update bundle');
        }

        // Get unit by ID from the DTO
        const unit = await unitRepo.findOne({
          where: { id: unitId },
        });

        if (!unit) {
          throw new BadRequestException('Unit not found');
        }

        // Update other properties of the bundle
        const updatedBundle = this.bundleRepository.merge(
          bundle,
          updateBundleDto,
        );

        if (servicesIds && servicesIds.length > 0) {
          // Get updated services by IDs from the DTO
          const services = await this.serviceRepository.find({
            where: {
              id: In(servicesIds),
              shop: {
                id: shopId,
              },
            },
          });

          if (services.length !== servicesIds.length) {
            throw new BadRequestException('Invalid service(s)');
          }

          updatedBundle.services = services;
        }

        // Update the unit relationship
        updatedBundle.unit = unit;

        // Save the updated bundle
        return await this.bundleRepository.save(updatedBundle);
      },
    );
  }

  async findAll(params: any): Promise<FindManyResponse<Bundle>> {
    const options = getPaginationOptions(params);
    options.relations = ['services', 'unit'];
    const [data, total] = await this.bundleRepository.findAndCount(options);
    return { data, total };
  }

  async findOneById(id: number): Promise<Bundle> {
    const Option: FindOneOptions<Bundle> = {
      where: { id },
      relations: ['unit', 'services', 'shop'],
    };

    const bundle = await this.bundleRepository.findOne(Option);

    if (!bundle) {
      throw new NotFoundException('Bundle not found');
    }

    return bundle;
  }

  async delete(id: number): Promise<void> {
    const bundle = await this.findOneById(id);
    if (!bundle) throw new NotFoundException();
    await this.bundleRepository.remove(bundle);
    return;
  }
}
