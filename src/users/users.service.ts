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
import { DbTransactionService } from '../common/services/db-transaction';
import { Express } from 'express';
import { KulImage } from '../images/entities/kul-image.entity';
import { ImageOwnerType } from '../images/enums';
import { UserRole } from './enums';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { Service } from '../services/entities/service.entity';
import { FindUsersQueryDto } from './dto/find-users-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(KulImage)
    private readonly imageRepo: Repository<KulImage>,
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
    @InjectRepository(KulGeolocation)
    private readonly kulGeolocationRepository: Repository<KulGeolocation>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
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

    const [data, total] = await this.userRepo.findAndCount(options);
    return { data, total, offset, limit };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<User> = {},
  ): Promise<User | null> {
    return await this.userRepo.findOne({
      where: { id },
      relations: ['image', 'location'],
      ...options,
    });
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return await this.userRepo.findOne({
      where: { email },
    });
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { phone_number, post_code, ...userData } = createUserDto;

    const phoneNumber = new PhoneNumber();
    phoneNumber.phone_number = phone_number;
    phoneNumber.post_code = post_code;

    const newUser = this.userRepo.create(userData);
    newUser.phoneNumber = phoneNumber;

    return this.userRepo.save(newUser);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOneById(id);
    if (!user) throw new NotFoundException();

    this.userRepo.merge(user, updateUserDto);

    // Check if latitude and longitude are provided in the updateUserDto
    if (updateUserDto.lat !== undefined && updateUserDto.lng !== undefined) {
      let geolocation = user.location;

      // If the user doesn't have a geolocation, create a new one
      if (!geolocation) {
        geolocation = new KulGeolocation();
        user.location = geolocation;
      }

      // Update the location fields
      geolocation.post_code_country = updateUserDto.post_code_country;
      geolocation.country = updateUserDto.country;
      geolocation.state = updateUserDto.state;
      geolocation.street = updateUserDto.street;
      geolocation.home_number = updateUserDto.home_number;
      geolocation.lat = updateUserDto.lat;
      geolocation.lng = updateUserDto.lng;
    }

    if (updateUserDto.phone_number || updateUserDto.post_code) {
      let phoneNumber = user.phoneNumber;
      if (!phoneNumber) {
        phoneNumber = new PhoneNumber();
        user.phoneNumber = phoneNumber;
      }
      if (updateUserDto.phone_number !== undefined) {
        phoneNumber.phone_number = updateUserDto.phone_number;
      }
      if (updateUserDto.post_code !== undefined) {
        phoneNumber.post_code = updateUserDto.post_code;
      }
    }

    return this.userRepo.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.userRepo.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const phoneNumber = user.phoneNumber;

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const userRepository = runner.manager.getRepository(User);
      const phoneNumberRepository = runner.manager.getRepository(PhoneNumber);

      await userRepository.remove(user);

      if (phoneNumber) {
        await phoneNumberRepository.remove(phoneNumber);
      }
    });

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
