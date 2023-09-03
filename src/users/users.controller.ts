import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  HttpStatus,
  MaxFileSizeValidator,
  NotFoundException,
  Param,
  ParseFilePipe,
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
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiFile } from '../common/decorators/api-file.decorator';
import {
  FindManyUsersDto,
  FindUsersQueryDto,
} from './dto/find-users-query.dto';

@Controller('users')
@ApiTags('Users')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all users', operationId: 'getUsers' })
  @ApiOkResponse({ type: FindManyUsersDto, description: 'The list of users' })
  getUsers(
    @Query() params?: FindUsersQueryDto,
  ): Promise<FindManyResponse<User>> {
    return this.usersService.findAll(params);
  }

  @Get('profile')
  @ApiOperation({
    summary: 'Get current user profile',
    operationId: 'getProfile',
  })
  @ApiOkResponse({ type: User, description: 'The current user' })
  async getProfile(@ActiveUser() activeUser: ActiveUserData): Promise<User> {
    const { sub: userId } = activeUser;
    const user = await this.usersService.findOneById(userId);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Patch('profile')
  @ApiOperation({
    summary: 'Update current user profile',
    operationId: 'updateProfile',
  })
  @ApiOkResponse({ type: User })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  updateProfile(
    @ActiveUser('sub') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.update(userId, updateUserDto);
  }

  @Post('profile/image')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiFile({ description: 'The profile image', required: true })
  @ApiOperation({
    summary: 'Update current user profile image',
    operationId: 'updateProfileImage',
  })
  @ApiOkResponse({ type: User, description: 'The updated user' })
  @ApiBadRequestResponse({ description: 'Image is missing from the request' })
  updateProfileImage(
    @ActiveUser('sub') userId: string,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new FileTypeValidator({ fileType: /jpe?g|png|webp/ }),
          new MaxFileSizeValidator({ maxSize: 2e6 }),
        ],
      }),
    )
    file: Express.Multer.File,
  ): Promise<User> {
    return this.usersService.updateProfileImage(userId, file);
  }

  @Get('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get a user by ID', operationId: 'getUserById' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User, description: 'The requested user' })
  @ApiNotFoundResponse({ description: 'User not found' })
  async getUserById(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    const user = await this.usersService.findOneById(id);
    if (!user) throw new NotFoundException();
    return user;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new user', operationId: 'createUser' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User, description: 'Newly created user' })
  @ApiBadRequestResponse({ description: 'Bad request' })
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
  @ApiNotFoundResponse({ description: 'User not found' })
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
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a user by ID',
    operationId: 'removeUserById',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'User not found' })
  removeUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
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
  @ApiNotFoundResponse({ description: 'User not found' })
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
  @ApiNotFoundResponse({ description: 'User not found' })
  demoteUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.demoteUser(id);
  }
}
