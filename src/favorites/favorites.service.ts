import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { UpdateFavoriteDto } from './dto/update-favorite.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Favorite } from './entities/favorite.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { Service } from 'src/services/entities/service.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
  ) {}

  async addFavorite(
    userId: string,
    createFavoriteDto: CreateFavoriteDto,
  ): Promise<Favorite> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const favorite = new Favorite();
    favorite.user = user;
    if (createFavoriteDto.shop === undefined) {
      throw new Error('Shop is not found.');
    }
    favorite.shop = createFavoriteDto.shop;

    if (createFavoriteDto.service === undefined) {
      throw new Error('Service is not found.');
    }
    favorite.service = createFavoriteDto.service;

    const savedFavorite = await this.favoriteRepository.save(favorite);

    // Initialize favoriteServices and favoriteShops if they are undefined
    if (!user.favoriteServices) {
      user.favoriteServices = [];
    }
    if (!user.favoriteShops) {
      user.favoriteShops = [];
    }

    // Update the user's favoriteServices and favoriteShops arrays
    user.favoriteServices.push(createFavoriteDto.service);
    user.favoriteShops.push(createFavoriteDto.shop);

    await this.userRepository.save(user);

    return savedFavorite;
  }

  async getFavorites(userId: string): Promise<Favorite[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userWithFavorites = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['favoriteItems'],
    });

    if (!userWithFavorites) {
      throw new NotFoundException('User favorites not found');
    }

    return userWithFavorites.favoriteItems;
  }

  async getFavoriteShopsAndServices(
    userId: string,
  ): Promise<{ shops: Shop[]; services: Service[] }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['favoriteShops', 'favoriteServices'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { shops: user.favoriteShops, services: user.favoriteServices };
  }

  async getFavoriteServices(userId: string): Promise<Service[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['favoriteServices'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.favoriteServices;
  }

  async getFavoriteShops(userId: string): Promise<Shop[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['favoriteShops'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.favoriteShops;
  }
}
