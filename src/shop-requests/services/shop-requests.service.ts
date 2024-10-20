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
import {
  NotificationChannel,
  ShopRequestStatus,
  UserRole,
  ValidationConstraint,
} from "@app/enums";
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
import { ShopRequestDto } from "@app/dto/shop-request.dto";

@Injectable()
export class ShopRequestsService {
  private readonly logger = new Logger(ShopRequestsService.name);

  constructor(
    @InjectRepository(ShopRequest)
    private readonly repo: Repository<ShopRequest>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly notificationService: ShopRequestsNotificationService,
  ) {}

  async create(
    { state, ...dto }: CreateShopRequestDto,
    activeUser: ActiveUserData,
  ): Promise<ShopRequestDto> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      select: { id: true, roles: true, shopRequest: { id: true } },
      relations: { shopRequest: true },
    });
    if (!user) throw new UnauthorizedException();

    if (user.roles.includes(UserRole.Shop)) {
      throw new ConflictException("User already has a shop");
    }

    if (user.shopRequest) {
      throw new ConflictException("User already has a pending request");
    }

    const cityCoordinatesForSelectedCity = cityCoordinates.get(state);

    if (!cityCoordinatesForSelectedCity) {
      throw new BadRequestException(
        GenericValidationError.errorFrom<CreateShopRequestDto>({
          property: "state",
          message: "Invalid city",
          constraint: ValidationConstraint.IsEnum,
        }),
      );
    }

    const newShopRequest = ShopRequest.create({
      ...dto,
      country: "Iraq",
      state,
      user,
      point: {
        type: "Point",
        coordinates: [
          cityCoordinatesForSelectedCity.lng,
          cityCoordinatesForSelectedCity.lat,
        ],
      },
    });

    return await this.repo.save(newShopRequest).then(ShopRequestDto.fromEntity);
  }

  async update(id: number, dto: UpdateShopRequestDto): Promise<ShopRequestDto> {
    const shopRequest = await this.repo.findOneBy({ id });

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }
    const dtoToUpdate = dto as Partial<ShopRequest>;

    let cityCoordinatesForSelectedCity: LatLng | undefined;
    if (dto.state) {
      cityCoordinatesForSelectedCity = cityCoordinates.get(dto.state);
      if (!cityCoordinatesForSelectedCity) {
        throw new BadRequestException(
          GenericValidationError.errorFrom<UpdateShopRequestDto>({
            property: "state",
            message: "Invalid city",
            constraint: ValidationConstraint.IsEnum,
          }),
        );
      }
      dtoToUpdate.point = {
        type: "Point",
        coordinates: [
          cityCoordinatesForSelectedCity.lng,
          cityCoordinatesForSelectedCity.lat,
        ],
      };
    }

    const updateResult = await this.repo.update(shopRequest.id, dtoToUpdate);
    if (updateResult.affected === 0) {
      throw new InternalServerErrorException("Failed to update shop request");
    }
    return (await this.findOneById(shopRequest.id))!;
  }

  async updateOwnShopRequest(
    activeUser: ActiveUserData,
    updateShopRequestDto: UpdateShopRequestDto,
  ): Promise<ShopRequestDto> {
    const shopRequest = await this.findOwnRequest(activeUser, {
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
    const shopRequest = await this.repo.findOne({
      where: { id },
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
              GenericValidationError.errorFrom<ReviewShopRequestDto>({
                property: "decision",
                message: "Invalid decision",
                constraint: ValidationConstraint.IsEnum,
              }),
            );
        }
      },
    );
  }

  async findAll(
    params: FindShopRequestsQueryDto,
  ): Promise<FindManyResponse<ShopRequestDto>> {
    const { offset = 0, limit = 10, includedResolved } = params;

    const [data, total] = await getPaginationResult<ShopRequest>({
      repo: this.repo,
      params,
      select: ShopRequestDto.Select,
      queryFields: ["name", "bio", "description"],
      filters: {
        country: params.country,
      },
      withDeleted: includedResolved,
    });

    return { data: data.map(ShopRequestDto.fromEntity), total, offset, limit };
  }

  findOneById(
    id: number,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequestDto | null> {
    return this.repo
      .findOne({
        ...options,
        where: { ...options?.where, id },
      })
      .then(ShopRequestDto.fromEntity);
  }

  findOwnRequest(
    activeUser: ActiveUserData,
    options: FindOneOptions<ShopRequest> = {},
  ): Promise<ShopRequest | null> {
    return this.repo.findOne({
      ...options,
      where: { ...options?.where, user: { id: activeUser.sub } },
    });
  }

  async resendNotification({
    shopRequestId,
    channel,
  }: ResendShopRequestNotificationDto): Promise<void> {
    const shopRequest = await this.repo.findOne({
      where: { id: shopRequestId },
      withDeleted: true,
    });
    if (!shopRequest)
      throw new BadRequestException(
        GenericValidationError.errorFrom<ResendShopRequestNotificationDto>({
          property: "shopRequestId",
          message: "Could not find a shop request matching the given ID",
          constraint: ValidationConstraint.Exists,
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
          GenericValidationError.errorFrom<ResendShopRequestNotificationDto>({
            property: "channel",
            message: "Invalid channel",
            constraint: ValidationConstraint.IsEnum,
          }),
        );
    }
  }

  async delete(id: number): Promise<void> {
    const shopRequest = await this.repo.findOneBy({ id });

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    await this.repo.remove(shopRequest);
  }

  async deleteOwnShopRequest(activeUser: ActiveUserData): Promise<void> {
    const shopRequest = await this.findOwnRequest(activeUser);

    if (!shopRequest) {
      throw new NotFoundException("Shop request not found");
    }

    await this.repo.remove(shopRequest);
  }
}
