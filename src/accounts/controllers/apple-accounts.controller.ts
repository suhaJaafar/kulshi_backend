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
import { AppleAccountsService } from "@app/services/apple-accounts.service";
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
import { AppleAccount } from "@app/entities/apple-account.entity";
import {
  FindAppleAccountsQueryDto,
  FindManyAppleAccountsDto,
} from "@app/dto/find-apple-accounts-query.dto";
import { ParseUUIDGenericPipe } from "@app/pipes";

@Controller("accounts/apple")
@ApiTags(Tag.Accounts)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class AppleAccountsController {
  constructor(private readonly appleAccountsService: AppleAccountsService) {}

  @Get()
  @ApiOperation({
    summary: "Get all Apple accounts",
    operationId: "getAppleAccounts",
  })
  @ApiOkResponse({ type: FindManyAppleAccountsDto })
  @ApiBadRequestGenericResponse()
  getAppleAccounts(
    @Query() params?: FindAppleAccountsQueryDto,
  ): Promise<FindManyResponse<AppleAccount>> {
    return this.appleAccountsService.findAll(params);
  }

  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get a Apple account by ID",
    operationId: "getAppleAccountById",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiOkResponse({ type: AppleAccount })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async getAppleAccountById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<AppleAccount> {
    const account = await this.appleAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove a Apple account by ID",
    operationId: "removeAppleAccount",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async removeAppleAccount(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<void> {
    await this.appleAccountsService.remove(id);
    return;
  }
}
