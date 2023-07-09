import {
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import {
  And,
  ArrayContains,
  FindManyOptions,
  FindOneOptions,
  FindOptionsOrder,
  Not,
  Repository,
} from 'typeorm';
import { User } from './entities/user.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { Express } from 'express';
import { Image } from '../images/entities/image.entity';
import { ImageOwnerType } from '../images/enums';
import { UserRole } from './enums';
import { Service } from 'src/services/entities/service.entity';
import { FindUsersQueryDto } from './dto/find-users-query.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Image) private readonly imageRepo: Repository<Image>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async findAll(
    params: FindUsersQueryDto = {},
  ): Promise<FindManyResponse<User>> {
    const { order, orderBy } = params;
    let sort: FindOptionsOrder<User> = {};
    if (order && orderBy) {
      sort = { [orderBy]: order };
    }
    const options: FindManyOptions<User> = {
      take: params.limit ?? 10,
      relations: ['image'],
      order: sort,
      where: {},
    };

    if (params.offset) options.skip = params.offset;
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
    if (params.gender) {
      options.where = {
        ...options.where,
        gender: params.gender,
      };
    }

    const [data, total] = await this.userRepo.findAndCount(options);
    return { data, total };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<User> = {},
  ): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['image'],
      ...options,
    });
    if (!user) throw new NotFoundException();
    return user;
  }

  create(createUserDto: CreateUserDto): Promise<User> {
    const newUser = this.userRepo.create(createUserDto);
    return this.userRepo.save(newUser);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();
    const newUser = this.userRepo.merge(user, updateUserDto);
    return this.userRepo.save(newUser);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();
    await this.userRepo.remove(user);
    return;
  }

  async updateProfileImage(
    userId: string,
    file: Express.Multer.File,
  ): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();
    if (user.id !== userId)
      throw new NotAcceptableException(
        'Only users can update their own profile image',
      );
    const oldImage = user.image;
    const uploadedImage = await this.cloudinaryService.uploadFile(file, {
      width: 300,
      height: 300,
    });

    let updatedUser: User;
    try {
      updatedUser = await this.dbTransactionService.runInTransaction(
        async (runner) => {
          const newImage = this.imageRepo.create({
            ownerType: ImageOwnerType.USER,
            url: uploadedImage.url,
            publicId: uploadedImage.public_id,
            user,
          });
          await runner.manager.save(newImage);
          user.image = newImage;
          await runner.manager.save(user);
          await runner.manager.remove(oldImage);

          return user;
        },
      );
    } catch (err) {
      await this.cloudinaryService.deleteFile(uploadedImage.public_id);
      console.error(err);
      throw new InternalServerErrorException();
    }
    return updatedUser;
  }

  async updateUserRole(userId: string, newRoles: UserRole[]): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) throw new NotFoundException();
    user.roles = newRoles;
    return this.userRepo.save(user);
  }
}
