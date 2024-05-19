import { AddShopImagesDto } from "@app/dto/add-shop-images.dto";
import { AddShopPhoneNumberDto } from "@app/dto/add-shop-phone-number.dto";
import { CreateShopDto } from "@app/dto/create-shop.dto";
import { FindNearShopsQueryDto } from "@app/dto/find-shops-query.dto";
import { GetShopsDto, GetShopsQueryDto } from "@app/dto/get-shops.dto";
import { ImageDto } from "@app/dto/image.dto";
import { RemoveShopPhoneNumberDto } from "@app/dto/remove-shop-phone-number.dto";
import { ShopDetailedDto } from "@app/dto/shop-detailed.dto";
import { ShopInfoDto } from "@app/dto/shop-info.dto";
import { UpdateShopDto } from "@app/dto/update-shop.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import { Category } from "@app/entities/category.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { ImageOwnerType, UserRole } from "@app/enums";
import { CategoriesService } from "@app/services/categories.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ImagesService } from "@app/services/images.service";
import { PhoneNumbersService } from "@app/services/phone-numbers.service";
import { UsersService } from "@app/services/users.service";
import { ViewsService } from "@app/services/views.service";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { CloudinaryService } from "@app/vendors/cloudinary";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";

@Injectable()
export class ShopsService {
  private readonly logger = new Logger(ShopsService.name);
  constructor(
    @InjectRepository(Shop)
    private readonly repo: Repository<Shop>,
    private readonly imagesService: ImagesService,
    private readonly usersService: UsersService,
    private readonly viewsService: ViewsService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly categoriesService: CategoriesService,
    private readonly phoneNumbersService: PhoneNumbersService,
  ) {}

  async create(createShopDto: CreateShopDto) {
    const { userId, categoriesIds, ...shopData } = createShopDto;
    const user = await this.usersService.findOneById(userId);

    if (!user) {
      throw new NotAcceptableException("User not found");
    }

    if (user.roles.includes(UserRole.Shop)) {
      throw new ConflictException("User is already a shop");
    }

    if (!categoriesIds.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "categoriesIds",
          message: "Categories are required",
        }),
      );
    }

    const categories = await this.categoriesService.findAllByIds(categoriesIds);

    if (categories.length !== categoriesIds.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "categoriesIds",
          message: "Some categories were not found",
        }),
      );
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          user.roles.push(UserRole.Shop);
          await queryRunner.manager.save(user);

          const newShop = this.repo.create({
            ...shopData,
            categories,
          });
          newShop.user = user;
          return await queryRunner.manager.save(newShop);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to create shop");
    }
  }

  async findNearbyShops(params: FindNearShopsQueryDto): Promise<Shop[]> {
    const { lat, lng, maxDistance } = params;

    const defaultMaxDistance = 10000;

    const finalLat = lat;
    const finalLng = lng;
    const finalMaxDistance = maxDistance || defaultMaxDistance;

    const nearbyShops = await this.repo
      .createQueryBuilder("shop")
      .innerJoin("shop.location", "geolocation")
      .where(
        `ST_DWithin(geolocation.coordinates, ST_GeogFromText(:point), :distance)`,
        {
          point: `POINT(${finalLng} ${finalLat})`,
          distance: finalMaxDistance,
        },
      )
      .getMany();

    return nearbyShops;
  }

  async find(options?: FindManyOptions<Shop>) {
    return this.repo.find(options);
  }

  // async findAll(
  //   params: GetShopsQueryDto = {},
  //   withInactive?: boolean,
  // ): Promise<FindManyResponse<GetShopsDto>> {
  //   const { offset = 0, limit = 10, sortByViews } = params;

  //   const [data, total] = await getPaginationResult<Shop>({
  //     repo: this.repo,
  //     select: GetShopsDto.Select,
  //     params,
  //     queryFields: ["id", "name", "bio", "viewCount"],
  //     customQuery: (query) => {
  //       if (params.categoriesIds?.length) {
  //         query
  //           .innerJoinAndSelect("query.categories", "category")
  //           .andWhere("category.id IN (:...categoryIds)", {
  //             categoryIds: params.categoriesIds,
  //           })
  //           .distinct(true);
  //       }

  //       if (sortByViews) {
  //         query.addOrderBy("query.viewCount", "DESC");
  //       }
  //     },
  //     filters: {
  //       active: withInactive ? undefined : true,
  //     },
  //   });

  //   const dataToReturn: GetShopsDto[] = data.map(GetShopsDto.fromEntity);

  //   return { data: dataToReturn, total, offset, limit };
  // }

  async findAll(
    params: GetShopsQueryDto = {},
    withInactive?: boolean,
  ): Promise<FindManyResponse<GetShopsDto>> {
    const { offset = 0, limit = 10, sortByViews } = params;

    const [data, total] = await getPaginationResult<Shop>({
      repo: this.repo,
      select: GetShopsDto.Select,
      params,
      queryFields: ["id", "name", "bio"],
      customQuery: (query) => {
        if (params.categoriesIds?.length) {
          query
            .innerJoinAndSelect("query.categories", "category")
            .andWhere("category.id IN (:...categoryIds)", {
              categoryIds: params.categoriesIds,
            })
            .distinct(true);
        }
      },
      filters: {
        active: withInactive ? undefined : true,
      },
    });

    const shopsWithViews = await Promise.all(
      data.map(async (shop) => {
        const viewData = await this.viewsService.getShopViews(shop.id);
        return { ...GetShopsDto.fromEntity(shop), totalViews: viewData.total };
      }),
    );

    if (sortByViews) {
      shopsWithViews.sort((a, b) => b.totalViews - a.totalViews);
    }

    const dataToReturn: GetShopsDto[] = shopsWithViews;

    return { data: dataToReturn, total, offset, limit };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<Shop> = {},
    withInactive?: boolean,
  ): Promise<Shop | null> {
    const shop = await this.repo.findOne({
      ...options,
      where: { ...options?.where, id, active: withInactive ? undefined : true },
    });

    if (shop) {
      shop.services = shop.services?.filter((service) => service.active);
      shop.bundles = shop.bundles?.filter((bundle) => bundle.active);
    }

    return shop;
  }

  async findOneByUserId(
    userId: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop | null> {
    return this.repo.findOne({
      ...options,
      where: { ...options?.where, user: { id: userId } },
    });
  }

  async update(
    id: string,
    { categoriesIds, coverId, ...dto }: UpdateShopDto,
    asUser?: boolean,
  ): Promise<ShopInfoDto> {
    const shop = await this.repo.findOne({
      where: asUser ? { user: { id } } : { id },
      relations: { categories: true, services: { category: true } },
      select: {
        id: true,
        categories: { id: true },
        services: { id: true, category: { id: true } },
      },
    });
    if (!shop) throw new NotFoundException();

    const changes: Partial<Shop> = { ...dto };

    if (typeof coverId === "number") {
      const cover = await this.imagesService.findOneByShopId(coverId, shop.id);
      if (!cover)
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "coverId",
            message: "Cover image not found",
          }),
        );
      changes.coverId = cover.id;
    }

    if (categoriesIds) {
      const categories =
        await this.categoriesService.findAllByIds(categoriesIds);
      if (categories.length !== categoriesIds.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "categoriesIds",
            message: "Some categories were not found",
          }),
        );
      }
      changes.categories = categories as Category[];

      // Check if services now have a category that is not in the shop's categories
      if (shop.services?.length) {
        if (!shop.categories?.length) {
          throw new NotAcceptableException(
            "Shop has services, therefore, it must have at least one category",
          );
        }
        changes.services = shop.services.map((service) => {
          const newCategoriesIncludesServiceCategory = categories.some(
            (category) => category.id === service.category.id,
          );
          if (!newCategoriesIncludesServiceCategory) {
            // Switch to the first category
            service.category = categories[0] as Category;
          }
          return service;
        });
      }
    }

    if (!Object.keys(changes).length) {
      throw new NotAcceptableException("No changes were provided");
    }

    await this.repo.save({ id: shop.id, ...changes });
    const savedShop = await this.repo.findOneOrFail({
      where: { id: shop.id },
      relations: ShopInfoDto.Relations,
      select: ShopInfoDto.Select,
    });
    return ShopInfoDto.fromEntity(savedShop);
  }

  async updateAsShopOwner(
    dto: UpdateShopDto,
    user: ActiveUserData,
  ): Promise<ShopInfoDto> {
    return this.update(user.sub, dto, true);
  }

  async remove(id: string): Promise<void> {
    const shop = await this.repo.findOne({
      where: { id },
      relations: {
        user: {
          shopRequest: true,
        },
        phoneNumbers: true,
        images: true,
      },
      withDeleted: true,
    });

    if (!shop?.user) {
      throw new NotFoundException("Shop not found");
    }

    const publicIds = shop.images?.map((image) => image.publicId) || [];

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const userRepository = runner.manager.getRepository(User);
      const shopRepository = runner.manager.getRepository(Shop);
      const phoneNumberRepository = runner.manager.getRepository(PhoneNumber);
      const user = shop.user;
      if (!user) throw new NotFoundException();
      user.roles = user.roles.filter((role) => role !== UserRole.Shop);
      user.shop = null as any;

      await userRepository.save(user);
      await shopRepository.remove(shop);

      if (user.shopRequest) {
        await runner.manager.remove(user.shopRequest);
      }

      const phoneNumbers = shop.phoneNumbers;
      if (phoneNumbers) {
        await phoneNumberRepository.remove(phoneNumbers);
      }
    });

    if (publicIds.length > 0) {
      for (const publicId of publicIds) {
        if (publicId) {
          await this.cloudinaryService.deleteFile(publicId);
        }
      }
    }

    return;
  }

  async addImagesAsShopOwner(
    { images }: AddShopImagesDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneByUserId(user.sub, {
      relations: { images: true },
      select: { id: true, images: { id: true } },
    });
    if (!shop) throw new ForbiddenException();

    const uploadedImages: CloudinaryResponse[] = [];
    for (const image of images) {
      const uploadedImage = await this.cloudinaryService.uploadFile(image);
      uploadedImages.push(uploadedImage);
    }

    const newImages: KulImage[] = [];
    if (shop.images) newImages.push(...shop.images);
    uploadedImages.forEach((image) => {
      newImages.push(
        KulImage.create({
          publicId: image.public_id,
          url: image.url,
          ownerType: ImageOwnerType.Shop,
        }),
      );
    });

    try {
      return this.repo.save({
        id: shop.id,
        images: [...(shop.images ?? []), ...newImages],
      });
    } catch (error) {
      this.logger.error(error);
      for (const image of uploadedImages) {
        await this.cloudinaryService.deleteFile(image.public_id);
      }
      throw new InternalServerErrorException("Failed to add images");
    }
  }

  async addPhoneNumber(
    dto: AddShopPhoneNumberDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneByUserId(user.sub);
    if (!shop) throw new ForbiddenException();

    const newPhoneNumber = PhoneNumber.create(dto);
    if (shop.phoneNumbers) {
      shop.phoneNumbers.push(newPhoneNumber);
    } else {
      shop.phoneNumbers = [newPhoneNumber];
    }

    try {
      return await this.repo.save(shop);
    } catch (error) {
      conflictBoundary(error);

      throw new InternalServerErrorException("Failed to add phone number");
    }
  }

  async removePhoneNumber(
    dto: RemoveShopPhoneNumberDto,
    user: ActiveUserData,
  ): Promise<void> {
    const shop = await this.findOneByUserId(user.sub, {
      relations: { phoneNumbers: true },
      select: { phoneNumbers: true, id: true },
    });
    if (!shop) throw new ForbiddenException();

    if (!shop.phoneNumbers?.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "phoneNumber",
          message: "Phone number not found",
        }),
      );
    }

    const phoneNumberToRemove = shop.phoneNumbers?.find(
      (phoneNumber) => phoneNumber.id === dto.id,
    );

    if (!phoneNumberToRemove) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "phoneNumber",
          message: "Phone number not found",
        }),
      );
    }

    await this.phoneNumbersService.delete(phoneNumberToRemove.id);
  }

  async removeImageById(id: number, user: ActiveUserData): Promise<void> {
    const shop = await this.repo.findOne({
      where: { user: { id: user.sub } },
      relations: { images: true },
      select: { id: true, images: { id: true } },
    });

    if (!shop) {
      throw new NotFoundException("Shop not found");
    }

    const imageToRemove = shop.images?.find((image) => image.id === id);

    if (!imageToRemove) {
      throw new NotFoundException("Image not found");
    }

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const imageRepository = runner.manager.getRepository(KulImage);
      shop.images = shop.images?.filter((image) => image.id !== id);
      await runner.manager.save(Shop, { id: shop.id, images: shop.images });
      await imageRepository.remove(imageToRemove);
    });
  }

  async addFavoriteShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const shop = await this.repo.findOne({
        where: { id: shopId, active: true },
        select: { id: true },
      });
      if (!shop) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "shopId",
            message: "Shop not found",
          }),
        );
      }

      const user = await this.usersService.findOneById(activeUser.sub, {
        relations: { favoriteShops: true },
        select: { favoriteShops: true },
      });

      if (!user) throw new UnauthorizedException();
      if (!user.favoriteShops) user.favoriteShops = [];

      const isShopAlreadyAdded = user.favoriteShops.some(
        (s) => s.id === shop.id,
      );

      if (isShopAlreadyAdded) {
        throw new NotAcceptableException("Shop is already added to favorites");
      }

      user.favoriteShops.push(shop);

      await runner.manager.save(User, user);
    });
  }

  async getFavoriteShops(activeUser: ActiveUserData): Promise<GetShopsDto[]> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        favoriteShops: {
          images: true,
        },
      },
      select: {
        favoriteShops: {
          id: true,
          name: true,
          bio: true,
          active: true,
          coverId: true,
        },
      },
      where: {
        favoriteShops: { active: true },
      },
    });
    if (!user) throw new UnauthorizedException("User not found");

    return (
      user.favoriteShops?.map((shop) => ({
        id: shop.id,
        name: shop.name,
        viewCount: shop.viewCount,
        bio: shop.bio,
        active: shop.active,
        cover: shop.images
          ?.map(
            (image): ImageDto => ({
              id: image.id,
              url: image.url,
              alt: image.alt,
            }),
          )
          .find((image) => image.id === shop.coverId),
      })) ?? []
    );
  }

  async checkShopIsFavorite(
    activeUser: ActiveUserData,
    id: string,
  ): Promise<boolean> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: { favoriteShops: true },
      select: { favoriteShops: true },
      where: {
        favoriteShops: { id, active: true },
      },
    });

    return !!user?.favoriteShops?.some((s) => s.id === id);
  }

  async removeFavoriteShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const user = await this.usersService.findOneById(activeUser.sub, {
        relations: { favoriteShops: true },
        select: { favoriteShops: true },
        where: {
          favoriteShops: { id: shopId, active: true },
        },
      });
      if (!user) throw new NotFoundException();

      // Find the index of the shop in favoriteShops array
      const favoriteShop = user.favoriteShops?.find(
        (shop) => shop.id === shopId,
      );

      if (!favoriteShop) {
        throw new NotFoundException("Shop not found in favorites");
      }

      await runner.manager
        .createQueryBuilder()
        .relation(User, "favoriteShops")
        .of(user)
        .remove(favoriteShop);
    });
  }

  async getShopDetails(
    id: string,
    withInactive?: boolean,
  ): Promise<ShopDetailedDto> {
    const shop = await this.repo.findOne({
      where: { id, active: withInactive ? undefined : true },
      select: ShopDetailedDto.Select,
      relations: ShopDetailedDto.Relations,
    });
    if (!shop) throw new NotFoundException();

    return ShopDetailedDto.fromEntity(shop);
  }
}
