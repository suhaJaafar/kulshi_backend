import { BadRequestException, Injectable } from '@nestjs/common';
import { PhoneDto } from './dto/phone.dto';
import { DbTransactionService } from '../../../common/services/db-transaction';
import { User } from '../../../users/entities/user.entity';
import { PhoneNumber } from '../../../phone-numbers/entities/phone-number.entity';
import { AuthTokens } from '../google/google-authentication.service';
import { AuthenticationService } from '../authentication.service';
import { UserRole } from '../../../users/enums';
import { restrictUserAccessToRoles } from '../../utils/tokens';
import { PhoneNumbersService } from '../../../phone-numbers/phone-numbers.service';

@Injectable()
export class PhoneAuthenticationService {
  constructor(
    private readonly phoneNumbersService: PhoneNumbersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly authService: AuthenticationService,
  ) {}

  async isPhoneNumberRegistered(phoneDto: PhoneDto): Promise<boolean> {
    const account = await this.phoneNumbersService.findOneByPhoneNumber(
      phoneDto,
    );
    return !!account;
  }

  async signupWithPhoneNumber(
    phoneDto: PhoneDto,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokens> {
    const newUser = await this.dbTransactionService.runInTransaction(
      async (runner): Promise<User> => {
        const user = User.create({
          givenName: '',
          phoneNumber: PhoneNumber.create({
            countryCode: +phoneDto.countryCode,
            phoneNumber: phoneDto.phoneNumber,
            phoneVerified: new Date(),
          }),
        });

        return await runner.manager.save(user);
      },
    );

    restrictUserAccessToRoles(newUser, restrictToRoles);
    return this.authService.generateTokens(newUser);
  }

  async loginWithPhoneNumber(
    phoneDto: PhoneDto,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokens> {
    const phoneNumber = await this.phoneNumbersService.findOneByPhoneNumber(
      phoneDto,
      ['user'],
    );
    if (!phoneNumber?.user) {
      throw new BadRequestException('Account not found');
    }
    restrictUserAccessToRoles(phoneNumber.user, restrictToRoles);
    return this.authService.generateTokens(phoneNumber.user);
  }
}
