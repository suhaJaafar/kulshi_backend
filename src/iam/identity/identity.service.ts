import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity';
import { Connection, QueryRunner, Repository } from 'typeorm';
import { LoginTicket } from 'google-auth-library';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../../accounts/phone-accounts/entities/phone-account.entity';
import { Image } from '../../images/entities/image.entity';

@Injectable()
export class IdentityService {
  constructor(
    private readonly connection: Connection,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(GoogleAccount)
    private readonly googleAccountRepo: Repository<GoogleAccount>,
    @InjectRepository(PhoneAccount)
    private readonly phoneAccountRepo: Repository<PhoneAccount>,
    @InjectRepository(Image)
    private readonly imageRepo: Repository<Image>,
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
      ...rest
    } = loginTicket.getPayload() || {};

    let createdUser: User;

    if (email) {
      const existingUser = await this.findUserByEmail(email);

      if (existingUser) {
        createdUser = await this.runInTransaction<User>(async (queryRunner) => {
          const newGoogleAccount = this.googleAccountRepo.create({
            email,
            googleId,
            picture,
            emailVerified: email_verified ? new Date() : undefined,
          });
          await queryRunner.manager.save(newGoogleAccount);

          newGoogleAccount.user = existingUser;
          await queryRunner.manager.save(existingUser);

          return existingUser;
        });
      } else {
        createdUser = await this.runInTransaction<User>(async (queryRunner) => {
          const newGoogleAccount = this.googleAccountRepo.create({
            email,
            googleId,
            picture,
            emailVerified: email_verified ? new Date() : undefined,
          });
          await queryRunner.manager.save(newGoogleAccount);

          let newImage: Image | undefined = undefined;
          if (picture) {
            newImage = this.imageRepo.create({ url: picture });
            await queryRunner.manager.save(newImage);
          }

          const newUser = this.userRepo.create({
            email,
            givenName,
            familyName,
            googleAccount: newGoogleAccount,
            images: newImage ? [newImage] : [],
          });

          await queryRunner.manager.save(newUser);

          return newUser;
        });
      }
      return createdUser;
    } else {
      throw new BadRequestException('Email is required');
    }
  }

  private async runInTransaction<T>(
    action: (runner: QueryRunner) => Promise<T>,
  ): Promise<T> {
    const queryRunner = this.connection.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const result = await action(queryRunner);

      await queryRunner.commitTransaction();
      return result;
    } catch (err) {
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();
    }
    return undefined as any;
  }
}
