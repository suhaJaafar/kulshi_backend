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
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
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
import { UploadImageDto } from "@app/dto/upload-image.dto";
import { ParseFileGenericPipe, ParseUUIDGenericPipe } from "@app/pipes";
import { UserProfileDto } from "@app/dto/user-profile.dto";
import { FileInterceptor } from "@nestjs/platform-express";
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
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Get all users", operationId: "getUsers" })
  @ApiOkResponse({ type: FindManyUsersDto })
  getUsers(
    @Query() params?: FindUsersQueryDto,
  ): Promise<FindManyResponse<User>> {
    return this.usersService.findAll(params);
  }

  @Get("profile")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Get current user profile",
    operationId: "getProfile",
  })
  @ApiOkResponse({ type: UserProfileDto })
  async getProfile(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<UserProfileDto> {
    const user = await this.usersService.findSelf(activeUser);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Patch("profile")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Update current user profile",
    operationId: "updateProfile",
  })
  @ApiOkResponse({ type: UserProfileDto })
  @ApiBadRequestGenericResponse()
  updateProfile(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserProfileDto> {
    return this.usersService.updateSelf(activeUser, updateUserDto);
  }

  @Post("profile/image")
  @Roles(UserRole.User)
  @UseInterceptors(FileInterceptor("file"))
  @ApiFile({ description: "The profile image", required: true })
  @ApiBody({ type: UploadImageDto })
  @ApiOperation({
    summary: "Update current user profile image",
    operationId: "updateProfileImage",
  })
  @ApiCreatedResponse({ type: UserProfileDto })
  @ApiBadRequestGenericResponse()
  updateProfileImage(
    @UploadedFile(ParseFileGenericPipe) file: Express.Multer.File,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<UserProfileDto> {
    return this.usersService.updateSelfProfileImage(activeUser, file);
  }

  @Get("by-id/:id")
  @Roles(UserRole.Admin)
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
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Create a new user", operationId: "createUser" })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestGenericResponse()
  createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Admin)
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
  @Roles(UserRole.Admin)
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
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Delete user account by self",
    operationId: "removeUserAccount",
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiNotFoundResponse()
  async deleteUser(
    @ActiveUser() activeUser: ActiveUserData,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    await this.usersService.softRemove(activeUser);
    await this.authService.logout(request, response);
  }

  @Get("soft-deleted")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Get deleted users",
    operationId: "getDeletedUsers",
  })
  @ApiOkResponse({ type: FindManyUsersDto })
  getDeletedUsers() {
    return this.usersService.getSoftDeletedUsers();
  }

  @Patch("restore/:id")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Restore a user by ID",
    operationId: "restoreUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getSoftDeletedUser(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<User> {
    const user = await this.usersService.restoreUser(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post("promote/:id")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SuperUser)
  @ApiOperation({
    summary: "Promote a user by ID",
    operationId: "promoteUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
  promoteUserById(@Param("id", ParseUUIDGenericPipe) id: string) {
    return this.usersService.promoteToAdmin(id);
  }

  @Post("demote/:id")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SuperUser)
  @ApiOperation({
    summary: "Demote a user by ID",
    operationId: "demoteUserById",
  })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
  demoteUserById(@Param("id", ParseUUIDGenericPipe) id: string) {
    return this.usersService.demoteUser(id);
  }
}
