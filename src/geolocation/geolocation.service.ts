import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { CreateGeolocationDto } from './dto/create-geolocation.dto';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import { UpdateGeolocationDto } from './dto/update-geolocation.dto';
import { UUID } from 'crypto';

@Injectable()
export class GeolocationService {
  constructor(
    @InjectRepository(KulGeolocation)
    private readonly kulGeolocationRepository: Repository<KulGeolocation>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async addLocationToShop(
    shopId: UUID,
    createGeolocationDto: CreateGeolocationDto,
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOneById(shopId);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    // Create and save the Geolocation entity
    const geolocation =
      this.kulGeolocationRepository.create(createGeolocationDto);
    const savedGeolocation = await this.kulGeolocationRepository.save(
      geolocation,
    );

    // Associate the Geolocation with the shop
    shop.location = savedGeolocation;

    // Save the updated shop
    return this.shopRepository.save(shop);
  }

  async addLocationToUser(
    userId: UUID,
    createGeolocationDto: CreateGeolocationDto,
  ): Promise<User> {
    const user = await this.userRepo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create and save the Geolocation entity
    const geolocation =
      this.kulGeolocationRepository.create(createGeolocationDto);
    const savedGeolocation = await this.kulGeolocationRepository.save(
      geolocation,
    );

    // Associate the Geolocation with the user
    user.location = savedGeolocation;

    // Save the updated user
    return this.userRepo.save(user);
  }

  async updateGeolocationForShop(
    shopId: UUID,
    updateGeolocationDto: UpdateGeolocationDto,
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOneById(shopId);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    // Check if a Geolocation entity exists for the shop
    if (shop.location) {
      // Update the existing Geolocation entity
      Object.assign(shop.location, updateGeolocationDto);
      await this.kulGeolocationRepository.save(shop.location);
    } else {
      // Create a new Geolocation entity if it doesn't exist
      const geolocation =
        this.kulGeolocationRepository.create(updateGeolocationDto);
      const savedGeolocation = await this.kulGeolocationRepository.save(
        geolocation,
      );
      shop.location = savedGeolocation;
    }

    // Save the updated shop
    return this.shopRepository.save(shop);
  }

  async updateGeolocationForUser(
    userId: UUID,
    updateGeolocationDto: UpdateGeolocationDto,
  ): Promise<User> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if a Geolocation entity exists for the user
    if (user.location) {
      // Update the existing Geolocation entity
      this.kulGeolocationRepository.merge(user.location, updateGeolocationDto);
      await this.kulGeolocationRepository.save(user.location);
    } else {
      // Create a new Geolocation entity if it doesn't exist
      const geolocation =
        this.kulGeolocationRepository.create(updateGeolocationDto);
      const savedGeolocation = await this.kulGeolocationRepository.save(
        geolocation,
      );
      user.location = savedGeolocation;
    }

    // Save the updated user
    return this.userRepo.save(user);
  }
}
