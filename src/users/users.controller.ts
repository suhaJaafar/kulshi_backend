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
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { User } from './entities/user.entity';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from './enums';
import {
  FindManyUsersDto,
  FindUsersQueryDto,
} from './dto/find-users-query.dto';
import { ApiFile } from '../common/decorators/api-file.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';
import { UploadUserImageDto } from './dto/upload-user-image.dto';
import { ParseFilePipe } from '../common/pipes/parse-file-pipe/parse-file.pipe';

@Controller('users')
@ApiTags('Users')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiCookieAuth()
@ApiUnauthorizedResponse()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all users', operationId: 'getUsers' })
  @ApiOkResponse({ type: FindManyUsersDto })
  getUsers(
    @Query() params?: FindUsersQueryDto,
  ): Promise<FindManyResponse<User>> {
    return this.usersService.findAll(params);
  }

  @Get('profile')
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Get current user profile',
    operationId: 'getProfile',
  })
  @ApiOkResponse({ type: User })
  async getProfile(@ActiveUser() activeUser: ActiveUserData): Promise<User> {
    const user = await this.usersService.findSelf(activeUser);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Patch('profile')
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Update current user profile',
    operationId: 'updateProfile',
  })
  @ApiOkResponse({ type: User })
  @ApiBadRequestResponse()
  updateProfile(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.updateSelf(activeUser, updateUserDto);
  }

  @Post('profile/image')
  @Roles(UserRole.USER)
  @UseInterceptors(FileInterceptor('file'), FileValidatorInterceptor)
  @ApiFile({ description: 'The profile image', required: true })
  @ApiBody({ type: UploadUserImageDto })
  @ApiOperation({
    summary: 'Update current user profile image',
    operationId: 'updateProfileImage',
  })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestResponse()
  updateProfileImage(
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<User> {
    return this.usersService.updateSelfProfileImage(activeUser, file);
  }

  @Get('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get a user by ID', operationId: 'getUserById' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User })
  @ApiNotFoundResponse()
  async getUserById(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    const user = await this.usersService.findOneById(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new user', operationId: 'createUser' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestResponse()
  createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update a user by ID',
    operationId: 'updateUserById',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User })
  @ApiNotFoundResponse()
  updateUserById(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    if (!updateUserDto.gender) {
      delete updateUserDto.gender;
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Delete a user by ID',
    operationId: 'removeUserById',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async removeUserById(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.usersService.remove(id);
    return;
  }

  @Post('promote/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER)
  @ApiOperation({
    summary: 'Promote a user by ID',
    operationId: 'promoteUserById',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User })
  @ApiNotFoundResponse()
  promoteUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.promoteToAdmin(id);
  }

  @Post('demote/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER)
  @ApiOperation({
    summary: 'Demote a user by ID',
    operationId: 'demoteUserById',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User })
  @ApiNotFoundResponse()
  demoteUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.demoteUser(id);
  }
}
