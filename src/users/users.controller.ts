import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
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

@Controller('users')
@ApiTags('Users')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users', operationId: 'getUsers' })
  @ApiOkResponse({ type: [User], description: 'The list of users' })
  getUsers(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get('profile')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.SHOP)
  @ApiOperation({
    summary: 'Get current user profile',
    operationId: 'getProfile',
  })
  @ApiOkResponse({ type: User, description: 'The current user' })
  getProfile(@ActiveUser() user: ActiveUserData): Promise<User> {
    const { sub: userId } = user;
    return this.usersService.findOneById(userId);
  }

  @Get('by-id/:id')
  @ApiOperation({ summary: 'Get a user by ID', operationId: 'getUserById' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User, description: 'The requested user' })
  @ApiNotFoundResponse({ description: 'User not found' })
  getUserById(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    return this.usersService.findOneById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user', operationId: 'createUser' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: User, description: 'Newly created user' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Patch('by-id/:id')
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
}
