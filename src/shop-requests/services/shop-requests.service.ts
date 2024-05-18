import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, QueryRunner, Repository } from "typeorm";
import { UsersService } from "@app/services/users.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { NotificationChannel, ShopRequestStatus, UserRole } from "@app/enums";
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
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { ResendShopRequestNotificationDto } from "@app/dto/resend-shop-request-notification.dto";
import { ShopRequestsNotificationService } from "@app/services/shop-requests-notification.service";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class ShopRequestsService {
  private readonly logger = new Logger(ShopRequestsService.name);

  constructor(
    @InjectRepository(ShopRequest)
    private readonly shopRequestRepo: Repository<ShopRequest>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly notificationService: ShopRequestsNotificationService,
  ) {}

  async create(
    { state, ...dto }: CreateShopRequestDto,
    activeUser: ActiveUserData,
  ) {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new UnauthorizedException();

    if (user.roles.includes(UserRole.Shop)) {
      throw new ConflictException("User already has a shop");
    }

    const previousRequest = await this.findOneByUserId(user.id);

    if (previousRequest) {
      throw new ConflictException("User already has a pending request");
    }

    const cityCoordinatesForSelectedCity = cityCoordinates.get(state);

    if (!cityCoordinatesForSelectedCity) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "state",
          message: "Invalid city",
        }),
      );
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const newShopRequest = ShopRequest.create({
            ...dto,
            country: "Iraq",
            state,
            point: {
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
    { state, ...dto }: UpdateShopRequestDto,
  ): Promise<ShopRequest> {
    const shopRequest = await this.findOneById(id);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    let cityCoordinatesForSelectedCity: LatLng | undefined;
    if (state) {
      cityCoordinatesForSelectedCity = cityCoordinates.get(state);
      if (!cityCoordinatesForSelectedCity) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "state",
            message: "Invalid city",
          }),
        );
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
            updatedShopRequest.point = {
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
    const shopRequest = await this.findSelf(activeUser, {
      select: { id: true },
    });

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    return this.update(shopRequest.id, updateShopRequestDto);
  }

  async reviewShopRequest(
    id: number,
    { decision }: ReviewShopRequestDto,
  ): Promise<void> {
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
          case ShopRequestStatus.Approved:
            // Create a new shop for the user
            user.shop = Shop.create({
              name: shopRequest.name,
              bio: shopRequest.bio,
              description: shopRequest.description,
              user,
              location: KulGeolocation.create({
                state: shopRequest.state,
                country: shopRequest.country,
                point: shopRequest.point,
              }),
              email: shopRequest.email,
              active: false,
              approvedAt: new Date(),
              requestedAt: shopRequest.createdAt,
              viewCount: 0,
            });

            if (shopRequest.phoneNumber && shopRequest.countryCode) {
              user.shop.phoneNumbers = [
                PhoneNumber.create({
                  phoneNumber: shopRequest.phoneNumber,
                  countryCode: shopRequest.countryCode,
                }),
              ];
            }
            // Add shop role to the user
            user.roles.push(UserRole.Shop);
            await queryRunner.manager.save(User, user);
            // Update the status to approved
            shopRequest.status = ShopRequestStatus.Approved;
            await queryRunner.manager.save(ShopRequest, shopRequest);
            // Soft delete the request apply for future reference
            await queryRunner.manager.softRemove(ShopRequest, shopRequest);

            if (shopRequest.email) {
              await this.notificationService.sendApprovalEmailNotification(
                shopRequest,
              );
            }

            if (shopRequest.phoneNumber && shopRequest.countryCode) {
              await this.notificationService.sendApprovalSMSNotification(
                shopRequest,
              );
            }

            return;

          case ShopRequestStatus.Rejected:
            // Update the status to rejected
            shopRequest.status = ShopRequestStatus.Rejected;
            await queryRunner.manager.save(ShopRequest, shopRequest);
            await queryRunner.manager.softRemove(ShopRequest, shopRequest);

            if (shopRequest.email) {
              await this.notificationService.sendRejectionEmailNotification(
                shopRequest,
              );
            }

            if (shopRequest.phoneNumber && shopRequest.countryCode) {
              await this.notificationService.sendRejectionSMSNotification(
                shopRequest,
              );
            }

            return;
          default:
            throw new BadRequestException(
              GenericValidationError.errorFrom({
                property: "decision",
                message: "Invalid decision",
              }),
            );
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
    const { offset = 0, limit = 10, includedResolved } = params;

    const [data, total] = await getPaginationResult<ShopRequest>({
      repo: this.shopRequestRepo,
      params,
      queryFields: ["name", "bio", "description"],
      filters: {
        country: params.country,
      },
      withDeleted: includedResolved,
    });

    return { data, total, offset, limit };
  }

  findOneById(
    id: number,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      ...options,
      where: { ...options?.where, id },
    });
  }

  findSelf(
    activeUser: ActiveUserData,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      ...options,
      where: { ...options?.where, user: { id: activeUser.sub } },
    });
  }

  findOneByUserId(
    userId: string,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.shopRequestRepo.findOne({
      ...options,
      where: { ...options?.where, user: { id: userId } },
    });
  }

  async resendNotification({
    shopRequestId,
    channel,
  }: ResendShopRequestNotificationDto): Promise<void> {
    const shopRequest = await this.shopRequestRepo.findOne({
      where: { id: shopRequestId },
      withDeleted: true,
    });
    if (!shopRequest)
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "shopRequestId",
          message: "Invalid shop request",
        }),
      );

    switch (`${shopRequest.status}:${channel}`) {
      case `${ShopRequestStatus.Approved}:${NotificationChannel.Email}`:
        await this.notificationService.sendApprovalEmailNotification(
          shopRequest,
        );
        return;
      case `${ShopRequestStatus.Approved}:${NotificationChannel.SMS}`:
        await this.notificationService.sendApprovalSMSNotification(shopRequest);
        return;
      case `${ShopRequestStatus.Rejected}:${NotificationChannel.Email}`:
        await this.notificationService.sendRejectionEmailNotification(
          shopRequest,
        );
        return;
      case `${ShopRequestStatus.Rejected}:${NotificationChannel.SMS}`:
        await this.notificationService.sendRejectionSMSNotification(
          shopRequest,
        );
        return;
      default:
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "channel",
            message: "Invalid channel",
          }),
        );
    }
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
