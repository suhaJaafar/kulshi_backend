import {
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
    const { servicesIds, ...rest } = createBundleDto;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          // Get unit
          const unit = await this.unitRepository.findOne({
            where: { id: createBundleDto.unitId },
          });
          if (!unit) {
            throw new NotFoundException('Unit not found');
          }

          // Get shop
          const shopOwner = await this.userRepository.findOne({
            where: { id: user.sub },
            relations: ['shop'],
          });

          if (!shopOwner || !shopOwner.shop) {
            throw new NotFoundException('Shop not found');
          }
          const shop = shopOwner.shop;

          // Get services
          const services = await this.serviceRepository.findBy({
            id: In(servicesIds),
          });
          if (services.length !== servicesIds.length) {
            throw new NotFoundException('Invalid service(s)');
          }

          // Create bundle
          const newBundle = Bundle.create({
            ...rest,
            unit,
            shop,
            services,
          });

          newBundle.unit = unit;
          newBundle.shop = shop;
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

  async update(
    id: number,
    updateBundleDto: UpdateBundleDto,
    userId: string,
  ): Promise<Bundle> {
    const bundle = await this.findOneById(id);
    if (!bundle) {
      throw new NotFoundException('Bundle not found');
    }

    const ownerBundle = await this.bundleRepository.findOne({
      where: { id },
      relations: ['shop'],
    });

    if (!ownerBundle) {
      throw new NotFoundException('Owner bundle not found');
    }

    const shopOwner = await this.shopRepository.findOne({
      where: { id: ownerBundle.shop.id },
      relations: ['user'],
    });

    if (!shopOwner || shopOwner.user!.id !== userId) {
      throw new NotAcceptableException('Unauthorized to update bundle');
    }

    // Get unit by ID from the DTO
    const unit = await this.unitRepository.findOne({
      where: { id: updateBundleDto.unitId },
    });

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    // Check if the user has permission to update the bundle
    if (bundle.shop.id !== shopOwner.id) {
      throw new UnauthorizedException('Unauthorized');
    }

    if (updateBundleDto.servicesIds && updateBundleDto.servicesIds.length > 0) {
      // Get updated services by IDs from the DTO
      const updatedServices = await this.serviceRepository.find({
        where: {
          id: In(updateBundleDto.servicesIds),
        },
      });

      if (updatedServices.length !== updateBundleDto.servicesIds.length) {
        throw new NotFoundException('Invalid service(s)');
      }

      bundle.services = updatedServices;
    }

    // Update the unit relationship
    bundle.unit = unit;

    // Update other properties of the bundle
    Object.assign(bundle, updateBundleDto);

    // Save the updated bundle
    return await this.bundleRepository.save(bundle);
  }

  async findAll(): Promise<Bundle[]> {
    return this.bundleRepository.find({ relations: ['services', 'unit'] });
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
