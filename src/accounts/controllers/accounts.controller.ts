import { Controller, Get, Param, UnauthorizedException } from "@nestjs/common";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { UsersService } from "@app/services/users.service";
import { AccountsDto } from "@app/dto/accounts.dto";
import { ParseUUIDGenericPipe } from "@app/pipes";

@Controller("accounts")
@ApiTags(Tag.Accounts)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class AccountsController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.User)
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
        appleAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    return {
      googleAccount: user.googleAccount,
      facebookAccount: user.facebookAccount,
      appleAccount: user.appleAccount,
    };
  }

  @Get("by-id/:id")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Get accounts for a user",
    operationId: "getAccountsForUser",
  })
  @ApiParam({
    name: "id",
    type: String,
    description: "User ID",
    format: "uuid",
  })
  @ApiOkResponse({
    description: "Accounts of the given user",
    type: AccountsDto,
  })
  @ApiBadRequestGenericResponse()
  async getAccountsForUser(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<AccountsDto> {
    const user = await this.usersService.findOneById(id, {
      relations: {
        facebookAccount: true,
        googleAccount: true,
        appleAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    return {
      googleAccount: user.googleAccount,
      facebookAccount: user.facebookAccount,
      appleAccount: user.appleAccount,
    };
  }
}
