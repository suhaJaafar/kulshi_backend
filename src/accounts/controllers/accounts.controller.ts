import { Controller, Get, UnauthorizedException } from "@nestjs/common";
import {
  ActiveUser,
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UsersService } from "@app/services/users.service";
import { AccountsDto } from "@app/dto/accounts.dto";

@Controller("accounts")
@ApiTags(Tag.Accounts)
@Auth(AuthType.Bearer, AuthType.Cookie)
@Roles(UserRole.USER)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class AccountsController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: "Get current user accounts",
    operationId: "getCurrentUserAccounts",
  })
  @ApiOkResponse({
    description: "Accounts of current authenticated user",
    type: AccountsDto,
  })
  async getCurrentUserAccounts(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<AccountsDto> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        facebookAccount: true,
        googleAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    return {
      googleAccount: user.googleAccount,
      facebookAccount: user.facebookAccount,
    };
  }
}
