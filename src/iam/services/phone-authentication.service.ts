import { BadRequestException, Injectable } from "@nestjs/common";
import { PhoneDto } from "@app/dto/phone.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { User } from "@app/entities/user.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { AuthenticationService } from "@app/services/authentication.service";
import { UserGender, UserRole, ValidationConstraint } from "@app/enums";
import { restrictUserAccessToRoles } from "@app/utils";
import { PhoneNumbersService } from "@app/services/phone-numbers.service";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class PhoneAuthenticationService {
  constructor(
    private readonly phoneNumbersService: PhoneNumbersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly authService: AuthenticationService,
  ) {}

  async isPhoneNumberRegistered(phoneDto: PhoneDto): Promise<boolean> {
    const account =
      await this.phoneNumbersService.findOneByPhoneNumber(phoneDto);
    return !!account;
  }

  async signupWithPhoneNumber(
    phoneDto: PhoneDto,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokensDto> {
    const newUser = await this.dbTransactionService.runInTransaction(
      async (runner): Promise<User> => {
        const user = User.create({
          givenName: "",
          gender: UserGender.None,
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
  ): Promise<AuthTokensDto> {
    const phoneNumber = await this.phoneNumbersService.findOneByPhoneNumber(
      phoneDto,
      { user: true },
    );
    if (!phoneNumber?.user) {
      throw new BadRequestException(
        GenericValidationError.errorFrom<PhoneDto>({
          property: "phoneNumber",
          message: `Account not found`,
          constraint: ValidationConstraint.Exists,
        }),
      );
    }
    restrictUserAccessToRoles(phoneNumber.user, restrictToRoles);
    return this.authService.generateTokens(phoneNumber.user);
  }
}
