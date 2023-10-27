import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { UsersService } from "@app/services/users.service";
import { CreateUserDto } from "@app/dto/create-user.dto";
import { UpdateUserDto } from "@app/dto/update-user.dto";
import { ActiveUser, ApiFile, Auth, Roles } from "@app/decorators";
import { AuthType, UserRole } from "@app/enums";
import { User } from "@app/entities/user.entity";
import {
  FindManyUsersDto,
  FindUsersQueryDto,
} from "@app/dto/find-users-query.dto";
import { FileValidatorInterceptor } from "@app/interceptors";
import { UploadUserImageDto } from "@app/dto/upload-user-image.dto";
import { ParseFilePipe } from "@app/pipes";

@Controller("users")
@ApiTags("Users")
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedResponse()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
  @ApiBadRequestResponse()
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
  @ApiBadRequestResponse()
  updateProfileImage(
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<User> {
    return this.usersService.updateSelfProfileImage(activeUser, file);
  }

  @Get("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Get a user by ID", operationId: "getUserById" })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: User })
  @ApiNotFoundResponse()
  async getUserById(@Param("id", ParseUUIDPipe) id: string): Promise<User> {
    const user = await this.usersService.findOneById(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Create a new user", operationId: "createUser" })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestResponse()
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
  @ApiNotFoundResponse()
  updateUserById(
    @Param("id", ParseUUIDPipe) id: string,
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
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async removeUserById(@Param("id", ParseUUIDPipe) id: string): Promise<void> {
    await this.usersService.remove(id);
    return;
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
  @ApiNotFoundResponse()
  promoteUserById(@Param("id", ParseUUIDPipe) id: string) {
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
  @ApiNotFoundResponse()
  demoteUserById(@Param("id", ParseUUIDPipe) id: string) {
    return this.usersService.demoteUser(id);
  }
}
