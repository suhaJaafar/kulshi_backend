import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Query,
} from "@nestjs/common";
import { FacebookAccountsService } from "@app/services/facebook-accounts.service";
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { FacebookAccount } from "@app/entities/facebook-account.entity";
import {
  FindFacebookAccountsQueryDto,
  FindManyFacebookAccountsDto,
} from "@app/dto/find-facebook-accounts-query.dto";
import { ParseUUIDGenericPipe } from "@app/pipes";

@Controller("accounts/facebook")
@ApiTags(Tag.Accounts)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class FacebookAccountsController {
  constructor(
    private readonly facebookAccountsService: FacebookAccountsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: "Get all Facebook accounts",
    operationId: "getFacebookAccounts",
  })
  @ApiOkResponse({ type: FindManyFacebookAccountsDto })
  @ApiBadRequestGenericResponse()
  getFacebookAccounts(
    @Query() params?: FindFacebookAccountsQueryDto,
  ): Promise<FindManyResponse<FacebookAccount>> {
    return this.facebookAccountsService.findAll(params);
  }

  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get a Facebook account by ID",
    operationId: "getFacebookAccountById",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiOkResponse({ type: FacebookAccount })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async getFacebookAccountById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<FacebookAccount> {
    const account = await this.facebookAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove a Facebook account by ID",
    operationId: "removeFacebookAccount",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async removeFacebookAccount(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<void> {
    await this.facebookAccountsService.remove(id);
    return;
  }
}
