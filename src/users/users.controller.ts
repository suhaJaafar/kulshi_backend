import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiBadRequestResponse,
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
@Auth(AuthType.Cookie)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiCreatedResponse({ type: User, description: 'Newly created user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiOperation({ summary: 'Create a new user', operationId: 'createUser' })
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOkResponse({ type: [User], description: 'The list of users' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiOperation({ summary: 'Get all users', operationId: 'getAllUsers' })
  getAllUsers() {
    return this.usersService.findAll();
  }

  @Get('profile')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.SHOP)
  @ApiOkResponse({ type: User, description: 'The current user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiOperation({
    summary: 'Get current user profile',
    operationId: 'getProfile',
  })
  getProfile(@ActiveUser() user: ActiveUserData) {
    const { sub: userId } = user;
    return this.usersService.findOne(userId);
  }

  @Get('by-id/:id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: User, description: 'The requested user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiOperation({ summary: 'Get a user by ID', operationId: 'getUserById' })
  getUserById(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('by-id/:id')
  @ApiOkResponse({ type: User, description: 'Newly updated user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiOperation({ summary: 'Update a user by ID', operationId: 'updateUser' })
  updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    if (!updateUserDto.gender) {
      delete updateUserDto.gender;
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete('by-id/:id')
  @ApiNoContentResponse({ description: 'User deleted' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized request' })
  @ApiNotFoundResponse({ description: 'User not found' })
  @ApiOperation({ summary: 'Delete a user by ID', operationId: 'removeUser' })
  removeUser(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
