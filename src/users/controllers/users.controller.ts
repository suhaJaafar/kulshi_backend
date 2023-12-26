import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
  forwardRef,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { UsersService } from "@app/services/users.service";
import { CreateUserDto } from "@app/dto/create-user.dto";
import { UpdateUserDto } from "@app/dto/update-user.dto";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiFile,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { User } from "@app/entities/user.entity";
import {
  FindManyUsersDto,
  FindUsersQueryDto,
} from "@app/dto/find-users-query.dto";
import { FileValidatorInterceptor } from "@app/interceptors";
import { UploadUserImageDto } from "@app/dto/upload-user-image.dto";
import { ParseFileGenericPipe, ParseUUIDGenericPipe } from "@app/pipes";
import { ACCESS_TOKEN_COOKIE_NAME } from "@app/constants";
import { extractTokenFromHeader } from "@app/utils";
import { AuthenticationService } from "@app/services/authentication.service";
import { Request, Response } from "express";

@Controller("users")
@ApiTags(Tag.Users)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class UsersController {
  private readonly logger = new Logger(UsersController.name);
  constructor(
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => AuthenticationService))
    private readonly authService: AuthenticationService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Get all users", operationId: "getUsers" })
  @ApiOkResponse({ type: FindManyUsersDto })
  getUsers(
    @Query() params?: FindUsersQueryDto,
  ): Promise<FindManyResponse<User>> {
    return this.usersService.findAll(params);
  }

  @Get("profile")
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Get current user profile",
    operationId: "getProfile",
  })
  @ApiOkResponse({ type: User })
  async getProfile(@ActiveUser() activeUser: ActiveUserData): Promise<User> {
    const user = await this.usersService.findSelf(activeUser);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Patch("profile")
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Update current user profile",
    operationId: "updateProfile",
  })
  @ApiOkResponse({ type: User })
  @ApiBadRequestGenericResponse()
  updateProfile(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.updateSelf(activeUser, updateUserDto);
  }

  @Post("profile/image")
  @Roles(UserRole.USER)
  @UseInterceptors(FileInterceptor("file"), FileValidatorInterceptor)
  @ApiFile({ description: "The profile image", required: true })
  @ApiBody({ type: UploadUserImageDto })
  @ApiOperation({
    summary: "Update current user profile image",
    operationId: "updateProfileImage",
  })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestGenericResponse()
  updateProfileImage(
    @UploadedFile(ParseFileGenericPipe) file: Express.Multer.File,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<User> {
    return this.usersService.updateSelfProfileImage(activeUser, file);
  }

  @Get("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Get a user by ID", operationId: "getUserById" })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  async getUserById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<User> {
    const user = await this.usersService.findOneById(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Create a new user", operationId: "createUser" })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestGenericResponse()
  createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Update a user by ID",
    operationId: "updateUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  updateUserById(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    if (!updateUserDto.gender) {
      delete updateUserDto.gender;
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Delete a user by ID",
    operationId: "removeUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  async removeUserById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<void> {
    await this.usersService.remove(id);
    return;
  }

  @Delete("account")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Delete user account by self",
    operationId: "removeUserAccount",
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async deleteUser(
    @ActiveUser() activeUser: ActiveUserData,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    await this.usersService.softRemove(activeUser);
    const cookieToken = request.signedCookies[ACCESS_TOKEN_COOKIE_NAME];
    const bearerToken = extractTokenFromHeader(request);

    await this.authService.logout(response, cookieToken, bearerToken);
  }

  @Get("soft-deleted")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Get soft deleted users",
    operationId: "getSofDeletedUsers",
  })
  @ApiOkResponse({ type: FindManyUsersDto })
  getSoftDeletedUsers() {
    return this.usersService.getSoftDeletedUsers();
  }

  @Patch("restore/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Restore a user by ID",
    operationId: "restoreUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  async getSoftDeletedUser(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<User> {
    const user = await this.usersService.restoreUser(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post("promote/:id")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER)
  @ApiOperation({
    summary: "Promote a user by ID",
    operationId: "promoteUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  promoteUserById(@Param("id", ParseUUIDGenericPipe) id: string) {
    return this.usersService.promoteToAdmin(id);
  }

  @Post("demote/:id")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER)
  @ApiOperation({
    summary: "Demote a user by ID",
    operationId: "demoteUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  demoteUserById(@Param("id", ParseUUIDGenericPipe) id: string) {
    return this.usersService.demoteUser(id);
  }
}
