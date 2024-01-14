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
import { SupportedLanguages, UserRole } from "@app/enums";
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
import { MailerService } from "@nestjs-modules/mailer";
import * as process from "process";
import { MessagingService } from "@app/services/messaging.service";

@Injectable()
export class ShopRequestsService {
  private readonly logger = new Logger(ShopRequestsService.name);

  constructor(
    @InjectRepository(ShopRequest)
    private readonly shopRequestRepo: Repository<ShopRequest>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly mailerService: MailerService,
    private readonly messagingService: MessagingService,
  ) {}

  async create(
    { state, ...dto }: CreateShopRequestDto,
    activeUser: ActiveUserData,
  ) {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new UnauthorizedException();

    if (user.roles.includes(UserRole.SHOP)) {
      throw new ConflictException("User already has a shop");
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
            lat: cityCoordinatesForSelectedCity.lat,
            lng: cityCoordinatesForSelectedCity.lng,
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
            updatedShopRequest.lat = cityCoordinatesForSelectedCity.lat;
            updatedShopRequest.lng = cityCoordinatesForSelectedCity.lng;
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
      loadEagerRelations: false,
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
          case "APPROVED":
            // Create a new shop for the user
            user.shop = Shop.create({
              name: shopRequest.name,
              bio: shopRequest.bio,
              description: shopRequest.description,
              user,
              location: KulGeolocation.create({
                state: shopRequest.state,
                lat: shopRequest.lat,
                lng: shopRequest.lng,
                country: shopRequest.country,
              }),
              email: shopRequest.email,
              active: false,
              approvedAt: new Date(),
              requestedAt: shopRequest.createdAt,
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
            user.roles.push(UserRole.SHOP);
            // Save the changes
            await queryRunner.manager.save(User, user);
            // Soft delete the request apply for future reference
            await queryRunner.manager.softRemove(ShopRequest, shopRequest);

            if (shopRequest.email) {
              try {
                const title =
                  shopRequest.language === SupportedLanguages.English
                    ? "Welcome to Kulshi"
                    : "مرحبا بك في تطبيق كلشي";
                await this.mailerService.sendMail({
                  to: shopRequest.email,
                  subject: title,
                  template: "shop-request-approved",
                  context: {
                    title,
                    arabic: shopRequest.language !== SupportedLanguages.English,
                  },
                  attachments: [
                    {
                      filename: "logo.png",
                      path: process.cwd() + "/public/brand-text.png",
                      cid: "logo",
                    },
                  ],
                });
              } catch (error) {
                this.logger.error(
                  `Failed to send email acceptance notification to ${shopRequest.email}`,
                  error,
                );
              }
            }

            try {
              const message =
                shopRequest.language === SupportedLanguages.English
                  ? "Congratulations! Your application to join Kulshi as a service provider has been accepted. We're excited to welcome you to our community. Please proceed to set up your shop and start showcasing your services. For any assistance, reach us at info@kulshiapp.com. Best wishes from the Kulshi Team."
                  : "تهانينا! تم قبول طلبك للانضمام إلى كلشي كمقدم خدمة. نحن متحمسون لاستقبالك في مجتمعنا. يرجى الانتقال لإعداد متجرك وبدء عرض خدماتك. لأي مساعدة، تواصل معنا على info@kulshiapp.com. أطيب التمنيات من فريق كلشي.";
              await this.messagingService.sendMessage(
                {
                  phoneNumber: shopRequest.phoneNumber,
                  countryCode: shopRequest.countryCode,
                },
                message,
              );
            } catch (error) {
              this.logger.error(
                `Failed to send SMS acceptance notification to ${shopRequest.phoneNumber}`,
                error,
              );
            }

            return;
          case "REJECTED":
            // Permanently delete the request apply for future reference
            await queryRunner.manager.remove(ShopRequest, shopRequest);

            if (shopRequest.email) {
              try {
                const title =
                  shopRequest.language === SupportedLanguages.English
                    ? "Kulshi Application Status - Important Information"
                    : "حالة طلب الانضمام إلى كلشي - معلومات هامة";
                await this.mailerService.sendMail({
                  to: shopRequest.email,
                  subject: title,
                  template: "shop-request-rejected",
                  context: {
                    title,
                    arabic: shopRequest.language !== SupportedLanguages.English,
                  },
                  attachments: [
                    {
                      filename: "logo.png",
                      path: process.cwd() + "/public/brand-text.png",
                      cid: "logo",
                    },
                  ],
                });
              } catch (error) {
                this.logger.error(
                  `Failed to send email rejection notification to ${shopRequest.email}`,
                  error,
                );
              }
            }

            try {
              const message =
                shopRequest.language === SupportedLanguages.English
                  ? "Thank you for your interest in Kulshi. Regrettably, your service provider application has not been accepted. Feel free to reapply in the future. For questions, contact us at info@kulshiapp.com. Best regards, Kulshi Team."
                  : "شكرًا لاهتمامك بـ كلشي. للأسف، لم يتم قبول طلبك كمقدم خدمة في الوقت الحالي. نشجعك على إعادة التقديم في المستقبل. للأسئلة، تواصل معنا على info@kulshiapp.com. مع أطيب التحيات، فريق كلشي.";
              await this.messagingService.sendMessage(
                {
                  phoneNumber: shopRequest.phoneNumber,
                  countryCode: shopRequest.countryCode,
                },
                message,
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
