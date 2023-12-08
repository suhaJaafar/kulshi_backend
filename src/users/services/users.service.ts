import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, QueryRunner, Repository } from "typeorm";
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

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async findAll(
    params: FindUsersQueryDto = {},
  ): Promise<FindManyResponse<User>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<User>({
      repo: this.userRepo,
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
    return this.userRepo.findOne({ where: { id }, ...options });
  }

  findOneByEmail(
    email: string,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.userRepo.findOne({ where: { email }, ...options });
  }

  findSelf(activeUser: ActiveUserData): Promise<User | null> {
    return this.findOneById(activeUser.sub, { relations: ["shop"] });
  }

  async create(dto: CreateUserDto): Promise<User> {
    const newUser = User.create(dto);

    try {
      return this.userRepo.save(newUser);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();

    const updatedUser = this.userRepo.merge(user, dto);

    try {
      return this.userRepo.save(updatedUser);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async updateSelf(
    activeUser: ActiveUserData,
    dto: UpdateUserDto,
  ): Promise<User> {
    const user = await this.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    const updatedUser = this.userRepo.merge(user, dto);

    try {
      return this.userRepo.save(updatedUser);
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();

    await this.userRepo.remove(user);
    return;
  }

  async updateSelfProfileImage(
    activeUser: ActiveUserData,
    file: Express.Multer.File,
  ): Promise<User> {
    const user = await this.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    let uploadedImage: CloudinaryResponse;

    try {
      uploadedImage = await this.cloudinaryService.uploadFile(file, {
        width: 300,
        height: 300,
      });
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException("Error uploading image");
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (runner) => {
          if (user.image) await runner.manager.remove(KulImage, user.image);
          user.image = KulImage.create({
            ownerType: ImageOwnerType.USER,
            url: uploadedImage.url,
            publicId: uploadedImage.public_id,
          });
          return await runner.manager.save(User, user);
        },
      );
    } catch (err) {
      this.logger.error(err);
      try {
        await this.cloudinaryService.deleteFile(uploadedImage.public_id);
      } catch (error) {
        this.logger.error(error);
      }
      throw new InternalServerErrorException("Error updating user's image");
    }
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

  async removeRelation(
    runner: QueryRunner,
    entity: User,
    relation: keyof User,
  ) {
    if (entity[relation]) {
      await runner.manager.remove(entity[relation]);
      entity[relation] = null as any;
    }
  }

  async removeSelf(activeUser: ActiveUserData) {
    const user = await this.findOneById(activeUser.sub);
    if (!user) throw new NotFoundException();

    try {
      return this.dbTransactionService.runInTransaction(async (runner) => {
        user.givenName = "Deleted";
        user.familyName = "Account";
        user.gender = null;
        user.email = null;
        user.roles = [];

        user.favoriteShops = [];

        await this.removeRelation(runner, user, "phoneNumber");
        await this.removeRelation(runner, user, "shopRequest");
        await this.removeRelation(runner, user, "googleAccount");
        await this.removeRelation(runner, user, "image");
        await this.removeRelation(runner, user, "shop");
        await this.removeRelation(runner, user, "facebookAccount");

        await runner.manager.save(User, user);
      });
    } catch (error) {
      conflictBoundary(error);
      throw new InternalServerErrorException(error);
    }
  }

  async promoteToAdmin(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (user.roles.includes(UserRole.ADMIN))
      throw new NotAcceptableException("User is already an admin");

    user.roles.push(UserRole.ADMIN);
    return this.userRepo.save(user);
  }

  async demoteUser(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (!user.roles.includes(UserRole.ADMIN))
      throw new NotAcceptableException("User is already not an admin");

    user.roles = user.roles.filter((role) => role !== UserRole.ADMIN);
    return this.userRepo.save(user);
  }
}
