import {
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { And, ArrayContains, FindOneOptions, Not, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { KulImage } from '../images/entities/kul-image.entity';
import { ImageOwnerType } from '../images/enums';
import { UserRole } from './enums';
import { FindUsersQueryDto } from './dto/find-users-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { conflictBoundary } from '../common/utils/error-boundaries.util';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import { DbTransactionService } from '../common/services/db-transaction';
import { PhoneDto } from '../iam/authentication/phone/dto/phone.dto';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async findAll(
    params: FindUsersQueryDto = {},
  ): Promise<FindManyResponse<User>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<User>(params);

    // Filter by roles
    if (params.roles) {
      options.where = {
        ...options.where,
        roles: ArrayContains(params.roles),
      };
      if (params.excludeRoles) {
        options.where = {
          ...options.where,
          roles: And(
            ArrayContains(params.roles),
            Not(ArrayContains(params.excludeRoles)),
          ),
        };
      }
    }

    // Filter by gender
    if (params.gender) {
      options.where = {
        ...options.where,
        gender: params.gender,
      };
    }

    options.skip = offset;
    options.take = limit;
    options.loadEagerRelations = false;
    options.relations = {
      image: true,
    };

    const [data, total] = await this.userRepo.findAndCount(options);
    return { data, total, offset, limit };
  }

  findOneById(
    id: string,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.userRepo.findOne({ where: { id }, ...options });
  }

  findSelf(activeUser: ActiveUserData): Promise<User | null> {
    return this.findOneById(activeUser.sub, { relations: ['shop'] });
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
      console.error(error);
      throw new InternalServerErrorException('Error uploading image');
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
      console.error(err);
      await this.cloudinaryService.deleteFile(uploadedImage.public_id);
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

  async promoteToAdmin(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (user.roles.includes(UserRole.ADMIN))
      throw new NotAcceptableException('User is already an admin');

    user.roles.push(UserRole.ADMIN);
    return this.userRepo.save(user);
  }

  async demoteUser(userId: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();

    if (!user.roles.includes(UserRole.ADMIN))
      throw new NotAcceptableException('User is already not an admin');

    user.roles = user.roles.filter((role) => role !== UserRole.ADMIN);
    return this.userRepo.save(user);
  }
}
