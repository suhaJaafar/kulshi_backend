import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, IsNull, Not, Repository } from "typeorm";
import { CreateUserDto } from "@app/dto/create-user.dto";
import { UpdateUserDto } from "@app/dto/update-user.dto";
import { User } from "@app/entities/user.entity";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { KulImage } from "@app/entities/kul-image.entity";
import { ImageOwnerType, UserRole } from "@app/enums";
import { FindUsersQueryDto } from "@app/dto/find-users-query.dto";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { PhoneDto } from "@app/dto/phone.dto";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { UserProfileDto } from "@app/dto/user-profile.dto";
import { GetShopsDto } from "@app/dto/get-shops.dto";

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async findAll(
    params: FindUsersQueryDto = {},
  ): Promise<FindManyResponse<User>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<User>({
      repo: this.repo,
      params,
      queryFields: ["id", "displayName", "email"],
      filters: {
        roles: params.roles,
        gender: params.gender,
      },
      customQuery: (query) => {
        if (params.excludeRoles) {
          query.andWhere("NOT query.roles @> :excludeRoles", {
            excludeRoles: params.excludeRoles,
          });
        }
      },
    });
    return { data, total, offset, limit };
  }

  findOneById(
    id: string,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.repo.findOne({
      ...options,
      where: { ...options?.where, id },
    });
  }

  async findUserFavoriteShops(
    activeUser: ActiveUserData,
  ): Promise<GetShopsDto[]> {
    const user = await this.repo
      .createQueryBuilder("user")
      .select("user.id")
      .where("user.id = :id", { id: activeUser.sub })
      .leftJoin("user.favoriteShops", "favoriteShops")
      .addSelect([
        "favoriteShops.id",
        "favoriteShops.name",
        "favoriteShops.bio",
        "favoriteShops.active",
      ])
      .leftJoin(
        "favoriteShops.images",
        "cover",
        "cover.id = favoriteShops.coverId",
      )
      .addSelect(["cover.id", "cover.url", "cover.alt"])
      .getOne();

    if (!user) throw new UnauthorizedException();

    return user.favoriteShops?.map(GetShopsDto.fromEntity) ?? [];
  }

  findOneByEmail(
    email: string,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.repo.findOne({
      ...options,
      where: { ...options?.where, email },
    });
  }

  findOneByShopId(
    shopId: string,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.repo.findOne({
      where: { shop: { id: shopId } },
      ...options,
    });
  }

  async findSelf(activeUser: ActiveUserData): Promise<UserProfileDto | null> {
    const user = await this.repo.findOne({
      where: { id: activeUser.sub },
      select: UserProfileDto.Select,
      relations: UserProfileDto.Relations,
    });
    return user && UserProfileDto.fromEntity(user);
  }

  async create(dto: CreateUserDto): Promise<User> {
    const newUser = User.create(dto);

    try {
      return this.repo.save(newUser);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();

    const updatedUser = this.repo.merge(user, dto);

    try {
      return this.repo.save(updatedUser);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async updateSelf(
    { sub: id }: ActiveUserData,
    dto: UpdateUserDto,
  ): Promise<UserProfileDto> {
    try {
      await this.repo.update({ id }, dto);
      const saved = await this.repo.findOneOrFail({
        where: { id },
        select: UserProfileDto.Select,
        relations: UserProfileDto.Relations,
      });
      return UserProfileDto.fromEntity(saved);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOneById(id);
    if (!user) {
      throw new UnauthorizedException("User unauthorized");
    }
    await this.repo.remove(user);
    return;
  }

  async softRemove(activeUser: ActiveUserData): Promise<void> {
    const user = await this.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();
    user.deletedAt = new Date();
    await this.repo.softRemove(user);
    return;
  }

  async hardDeleteUsers(): Promise<void> {
    const usersToDelete = await this.repo.find({
      where: {
        deletedAt: Not(IsNull()),
      },
      withDeleted: true,
    });

    for (const user of usersToDelete) {
      await this.repo.delete(user.id);
    }
  }

  async getSoftDeletedUsers(): Promise<User[]> {
    return await this.repo.find({
      where: {
        deletedAt: Not(IsNull()),
      },
      withDeleted: true,
    });
  }

  async restoreUser(id: string): Promise<User | null> {
    const user = await this.repo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!user) {
      throw new NotFoundException("User not found or not soft-deleted.");
    }
    user.deletedAt = null;
    await this.repo.save(user);
    return user;
  }

  async updateSelfProfileImage(
    activeUser: ActiveUserData,
    file: Express.Multer.File,
  ): Promise<UserProfileDto> {
    const user = await this.repo.findOne({
      where: {
        id: activeUser.sub,
      },
      relations: { image: true },
      select: { id: true, image: { id: true } },
    });
    if (!user) throw new NotFoundException();

    let uploadedImage: CloudinaryResponse;
    await this.dbTransactionService
      .runInTransaction(async (runner) => {
        if (user.image) {
          await runner.manager.remove(KulImage, user.image);
        }
        uploadedImage = await this.cloudinaryService.uploadFile(file, {
          width: 300,
          height: 300,
          crop: "thumb",
        });
        user.image = KulImage.create({
          ownerType: ImageOwnerType.User,
          url: uploadedImage.secure_url,
          publicId: uploadedImage.public_id,
        });
        await runner.manager.save(User, user);
      })
      .catch(async (err) => {
        this.logger.error(err);
        try {
          await this.cloudinaryService.deleteFile(uploadedImage.public_id);
        } catch (error) {
          this.logger.error(error);
        }
        throw new InternalServerErrorException("Error updating user's image");
      });

    const savedUser = await this.repo.findOneOrFail({
      where: { id: user.id },
      relations: UserProfileDto.Relations,
      select: UserProfileDto.Select,
    });
    return UserProfileDto.fromEntity(savedUser);
  }

  async updateOwnPhone(activeUser: ActiveUserData, dto: PhoneDto) {
    const user = await this.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    try {
      return this.dbTransactionService.runInTransaction(async (runner) => {
        if (user.phoneNumber) {
          await runner.manager.remove(PhoneNumber, user.phoneNumber);
        }
        user.phoneNumber = PhoneNumber.create(dto);
        return runner.manager.save(User, user);
      });
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async promoteToAdmin(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (user.roles.includes(UserRole.Admin))
      throw new NotAcceptableException("User is already an admin");

    user.roles.push(UserRole.Admin);
    return this.repo.save(user);
  }

  async demoteUser(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (!user.roles.includes(UserRole.Admin))
      throw new NotAcceptableException("User is already not an admin");

    user.roles = user.roles.filter((role) => role !== UserRole.Admin);
    return this.repo.save(user);
  }
}
