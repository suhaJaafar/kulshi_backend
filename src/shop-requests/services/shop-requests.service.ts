import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, QueryRunner, Repository } from "typeorm";
import { UsersService } from "@app/services/users.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UserRole } from "@app/enums";
import { User } from "@app/entities/user.entity";
import { Shop } from "@app/entities/shop.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { CreateShopRequestDto } from "@app/dto/create-shop-request.dto";
import { ReviewShopRequestDto } from "@app/dto/review-shop-request.dto";
import { getPaginationResult } from "@app/utils";
import { FindShopRequestsQueryDto } from "@app/dto/find-shop-requests-query.dto";
import { UpdateShopRequestDto } from "@app/dto/update-shop-request.dto";
import { cityCoordinates } from "../constants";
import { NotifyService } from "../../notify/services/notify.service";

@Injectable()
export class ShopRequestsService {
  private readonly logger = new Logger(ShopRequestsService.name);

  constructor(
    @InjectRepository(ShopRequest)
    private readonly shopRequestRepo: Repository<ShopRequest>,
    private readonly usersService: UsersService,
    private readonly notifyService: NotifyService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(
    createShopRequestDto: CreateShopRequestDto,
    activeUser: ActiveUserData,
  ) {
    const { state, ...dto } = createShopRequestDto;
    const user = await this.usersService.findOneById(activeUser.sub);

    if (!user) throw new NotFoundException("User not found");

    if (user.roles.includes(UserRole.SHOP)) {
      throw new ConflictException("User is already a shop");
    }

    const previousRequest = await this.findOneByUserId(user.id);

    if (previousRequest) {
      throw new ConflictException("User already has a pending request");
    }

    const cityCoordinatesForSelectedCity = cityCoordinates.get(state);

    if (!cityCoordinatesForSelectedCity) {
      throw new BadRequestException("Invalid city");
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const newShopRequest = ShopRequest.create({
            ...dto,
            country: "Iraq",
            state,
            coordinates: {
              type: "Point",
              coordinates: [
                cityCoordinatesForSelectedCity.lng,
                cityCoordinatesForSelectedCity.lat,
              ],
            },
          });

          newShopRequest.user = user;
          return await queryRunner.manager.save(newShopRequest);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to create shop request");
    }
  }

  async update(
    id: number,
    updateShopRequestDto: UpdateShopRequestDto,
  ): Promise<ShopRequest> {
    const shopRequest = await this.findOneById(id);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    const { state, ...dto } = updateShopRequestDto;

    let cityCoordinatesForSelectedCity: LatLng | undefined;
    if (state) {
      cityCoordinatesForSelectedCity = cityCoordinates.get(state);
      if (!cityCoordinatesForSelectedCity) {
        throw new BadRequestException("Invalid city");
      }
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const updatedShopRequest = this.shopRequestRepo.merge(
            shopRequest,
            dto,
          );
          if (state && cityCoordinatesForSelectedCity) {
            updatedShopRequest.state = state;
            updatedShopRequest.coordinates = {
              type: "Point",
              coordinates: [
                cityCoordinatesForSelectedCity.lng,
                cityCoordinatesForSelectedCity.lat,
              ],
            };
          }

          return await queryRunner.manager.save(updatedShopRequest);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to update shop request");
    }
  }

  async updateOwnShopRequest(
    activeUser: ActiveUserData,
    updateShopRequestDto: UpdateShopRequestDto,
  ): Promise<ShopRequest> {
    const shopRequest = await this.findSelf(activeUser);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    return this.update(shopRequest.id, updateShopRequestDto);
  }

  async reviewShopRequest(
    id: number,
    dto: ReviewShopRequestDto,
  ): Promise<void> {
    const { decision } = dto;

    const shopRequest = await this.findOneById(id, {
      relations: { user: true },
    });

    if (!shopRequest) throw new NotFoundException("Shop request not found");
    const user = shopRequest.user;

    if (!user) {
      throw new InternalServerErrorException(
        "Shop request is corrupted! No linked user found to this shop request",
      );
    }

    return await this.dbTransactionService.runInTransaction(
      async (queryRunner: QueryRunner) => {
        switch (decision) {
          case "APPROVED":
            // Create a new shop for the user
            user.shop = Shop.create({
              name: shopRequest.name,
              bio: shopRequest.bio,
              description: shopRequest.description,
              user,
              location: KulGeolocation.create({
                state: shopRequest.state,
                country: shopRequest.country,
                coordinates: {
                  type: "Point",
                  coordinates: [
                    shopRequest.coordinates.coordinates[0],
                    shopRequest.coordinates.coordinates[1],
                  ],
                },
              }),
              active: false,
              approvedAt: new Date(),
              requestedAt: shopRequest.createdAt,
            });
            user.roles.push(UserRole.SHOP);
            await queryRunner.manager.save(User, user);
            // Soft delete the request apply for future reference
            await queryRunner.manager.softRemove(ShopRequest, shopRequest);
            try {
              await this.notifyService.sendApprovalEmail(
                shopRequest.email,
                shopRequest.name,
              );
            } catch (error) {
              this.logger.error(
                `Failed to send email acceptance notification to ${shopRequest.email}`,
                error,
              );
            }
            try {
              await this.notifyService.sendMessage(
                {
                  phoneNumber: shopRequest.phoneNumber,
                  countryCode: shopRequest.countryCode,
                },
                'انت تتلقى هذه الرسالة من تطبيق "كُلشي" ، مبروك لقد تم قبول طلبك لأضافة محل . ',
              );
            } catch (error) {
              this.logger.error(
                `Failed to send SMS acceptance notification to ${shopRequest.phoneNumber}`,
                error,
              );
            }

            return;
          case "REJECTED":
            await queryRunner.manager.remove(ShopRequest, shopRequest);

            try {
              await this.notifyService.sendRejectEmail(
                shopRequest.email,
                shopRequest.name,
              );
            } catch (error) {
              this.logger.error(
                `Failed to send email rejection notification to ${shopRequest.email}`,
                error,
              );
            }
            try {
              await this.notifyService.sendMessage(
                {
                  phoneNumber: shopRequest.phoneNumber,
                  countryCode: shopRequest.countryCode,
                },
                'انت تتلقى هذه الرسالة من تطبيق "كُلشي" ، نعتذر لقد تم رفض طلبك لأضافة محل . ',
              );
            } catch (error) {
              this.logger.error(
                `Failed to send SMS rejection notification to ${shopRequest.phoneNumber}`,
                error,
              );
            }

            return;
          default:
            throw new BadRequestException("Invalid decision");
        }
      },
    );
  }

  async count(): Promise<number> {
    return this.shopRequestRepo.count();
  }

  async findAll(
    params: FindShopRequestsQueryDto,
  ): Promise<FindManyResponse<ShopRequest>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<ShopRequest>({
      repo: this.shopRequestRepo,
      params,
      queryFields: ["name", "bio", "description"],
      filters: {
        country: params.country,
      },
    });

    return { data, total, offset, limit };
  }

  findOneById(
    id: number,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      where: { id },
      ...options,
    });
  }

  findSelf(
    activeUser: ActiveUserData,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      where: { user: { id: activeUser.sub } },
      ...options,
    });
  }

  findOneByUserId(
    userId: string,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      where: { user: { id: userId } },
      ...options,
    });
  }

  async delete(id: number): Promise<void> {
    const shopRequest = await this.findOneById(id);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    await this.shopRequestRepo.remove(shopRequest);
  }

  async deleteOwnShopRequest(activeUser: ActiveUserData): Promise<void> {
    const shopRequest = await this.findSelf(activeUser);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    await this.shopRequestRepo.remove(shopRequest);
  }
}
