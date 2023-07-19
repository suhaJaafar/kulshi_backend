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
    favorite.favoriteItems = user;

    if (
      createFavoriteDto.shop === undefined &&
      createFavoriteDto.service === undefined
    ) {
      throw new Error('Either shop or service should be provided.');
    }

    // Initialize favoriteServices and favoriteShops if they are undefined
    if (!user.favoriteServices) {
      user.favoriteServices = [];
    }
    if (!user.favoriteShops) {
      user.favoriteShops = [];
    }

    if (createFavoriteDto.shop !== undefined) {
      favorite.shop = createFavoriteDto.shop;
      user.favoriteShops.push(createFavoriteDto.shop);
    }

    if (createFavoriteDto.service !== undefined) {
      favorite.service = createFavoriteDto.service;
      user.favoriteServices.push(createFavoriteDto.service);
    }

    const savedFavorite = await this.favoriteRepository.save(favorite);

    await this.userRepository.save(user);

    return savedFavorite;
  }

  async getFavorites(
    userId: string,
    filterByShop = false,
    filterByService = false,
  ): Promise<Favorite[]> {
    const relations: string[] = ['favoriteItems'];

    if (filterByShop) {
      relations.push('favoriteShops');
    }

    if (filterByService) {
      relations.push('favoriteServices');
    }

    const userWithFavorites = await this.userRepository.findOne({
      where: { id: userId },
      relations,
    });

    if (!userWithFavorites) {
      throw new NotFoundException('User favorites not found');
    }

    return userWithFavorites.favoriteItems;
  }

  async deleteFavorite(userId: string, favoriteId: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    const favorite = await this.favoriteRepository.findOne({
      where: { id: favoriteId },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    // Remove the favorite from the user's arrays
    user.favoriteItems = user.favoriteItems.filter(
      (item) => item.id !== favoriteId,
    );
    user.favoriteServices = user.favoriteServices.filter(
      (service) => service.id !== favorite.service.id,
    );
    user.favoriteShops = user.favoriteShops.filter(
      (shop) => shop.id !== favorite.shop.id,
    );

    // Delete the favorite
    await this.favoriteRepository.remove(favorite);

    // Save the updated user
    await this.userRepository.save(user);
  }
}
