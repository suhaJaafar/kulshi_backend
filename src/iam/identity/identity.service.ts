import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity';
import { Repository } from 'typeorm';
import { LoginTicket } from 'google-auth-library';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../../accounts/phone-accounts/entities/phone-account.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import { DbTransactionService } from '../../common/services/db-transaction';
import { ImageOwnerType } from '../../images/enums';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '../../users/enums';
import { ActiveUserData } from '../interfaces/active-user-data.interface';

@Injectable()
export class IdentityService {
  constructor(
    private readonly dbTransactionService: DbTransactionService,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(GoogleAccount)
    private readonly googleAccountRepo: Repository<GoogleAccount>,
    @InjectRepository(PhoneAccount)
    private readonly phoneAccountRepo: Repository<PhoneAccount>,
    @InjectRepository(KulImage)
    private readonly imageRepo: Repository<KulImage>,
    private readonly configService: ConfigService,
  ) {}

  async findUserByEmail(email: string) {
    const user = await this.userRepo.findOneBy({ email });

    if (user) {
      return user;
    }

    const googleAccount = await this.googleAccountRepo.findOne({
      where: { email },
      relations: ['user'],
    });

    if (googleAccount) {
      return googleAccount.user;
    }

    return;
  }

  async findUserByGoogleId(googleId: string) {
    const googleAccount = await this.googleAccountRepo.findOne({
      where: { googleId },
      relations: ['user'],
    });

    if (googleAccount) {
      return googleAccount.user;
    }

    return;
  }

  async createUserWithGoogleAccount(loginTicket: LoginTicket) {
    const {
      email,
      sub: googleId,
      given_name: givenName,
      family_name: familyName,
      email_verified,
      picture,
    } = loginTicket.getPayload() || {};
    const superUsers = this.configService
      .get<string>('SUPER_USERS')
      ?.split(',');

    let createdUser: User;

    if (email) {
      const existingUser = await this.findUserByEmail(email);

      if (existingUser) {
        createdUser = await this.dbTransactionService.runInTransaction<User>(
          async (queryRunner) => {
            const newGoogleAccount = this.googleAccountRepo.create({
              email,
              googleId,
              picture,
              emailVerified: email_verified ? new Date() : undefined,
            });
            await queryRunner.manager.save(newGoogleAccount);

            await queryRunner.manager.save(existingUser);

            return existingUser;
          },
        );
      } else {
        createdUser = await this.dbTransactionService.runInTransaction<User>(
          async (queryRunner) => {
            const newGoogleAccount = this.googleAccountRepo.create({
              email,
              googleId,
              picture,
              emailVerified: email_verified ? new Date() : undefined,
            });
            await queryRunner.manager.save(newGoogleAccount);

            let newImage: KulImage | undefined = undefined;
            if (picture) {
              newImage = this.imageRepo.create({
                url: picture,
                ownerType: ImageOwnerType.USER,
              });
              await queryRunner.manager.save(newImage);
            }

            const newUser = this.userRepo.create({
              email,
              givenName,
              familyName,
              googleAccount: newGoogleAccount,
              image: newImage,
            });

            if (superUsers?.includes(email)) {
              newUser.roles = [UserRole.USER, UserRole.ADMIN, UserRole.SUPER];
            }

            await queryRunner.manager.save(newUser);

            return newUser;
          },
        );
      }
      return createdUser;
    } else {
      throw new BadRequestException('Email is required');
    }
  }

  async isUserAdmin(activeUser: ActiveUserData) {
    const user = await this.userRepo.findOneBy({ id: activeUser.sub });
    if (!user) return false;
    return user.roles.includes(UserRole.ADMIN);
  }
}
