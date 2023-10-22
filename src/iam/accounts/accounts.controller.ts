import { Controller, Get, UnauthorizedException } from "@nestjs/common";
import { Auth } from "../decorators/auth.decorator";
import { AuthType } from "../enums";
import { Roles } from "../authorization/decorators/roles/roles.decorator";
import { UserRole } from "../../users/enums";
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { UsersService } from "../../users/users.service";
import { ActiveUser } from "../decorators/active-user.decorator";
import { ActiveUserData } from "../interfaces/active-user-data.interface";
import { AccountsDto } from "./dto/accounts.dto";

@Controller("accounts")
@Auth(AuthType.Bearer, AuthType.Cookie)
@Roles(UserRole.USER)
@ApiUnauthorizedResponse()
@ApiTags("Accounts")
export class AccountsController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: "Get current user accounts",
    operationId: "getCurrentUserAccounts",
  })
  @ApiOkResponse({ type: AccountsDto })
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
