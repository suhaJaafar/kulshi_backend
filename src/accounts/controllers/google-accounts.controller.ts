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
import { GoogleAccountsService } from "@app/services/google-accounts.service";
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
import { GoogleAccount } from "@app/entities/google-account.entity";
import {
  FindGoogleAccountsQueryDto,
  FindManyGoogleAccountsDto,
} from "@app/dto/find-google-accounts-query.dto";
import { ParseUUIDGenericPipe } from "@app/pipes";

@Controller("accounts/google")
@ApiTags(Tag.Accounts)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class GoogleAccountsController {
  constructor(private readonly googleAccountsService: GoogleAccountsService) {}

  @Get()
  @ApiOperation({
    summary: "Get all Google accounts",
    operationId: "getGoogleAccounts",
  })
  @ApiOkResponse({ type: FindManyGoogleAccountsDto })
  @ApiBadRequestGenericResponse()
  getGoogleAccounts(
    @Query() params?: FindGoogleAccountsQueryDto,
  ): Promise<FindManyResponse<GoogleAccount>> {
    return this.googleAccountsService.findAll(params);
  }

  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get a Google account by ID",
    operationId: "getGoogleAccountById",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiOkResponse({ type: GoogleAccount })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async getGoogleAccountById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<GoogleAccount> {
    const account = await this.googleAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove a Google account by ID",
    operationId: "removeGoogleAccount",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async removeGoogleAccount(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<void> {
    await this.googleAccountsService.remove(id);
    return;
  }
}
