import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
} from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { CreateGeolocationDto } from './dto/create-geolocation.dto';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { UpdateGeolocationDto } from './dto/update-geolocation.dto';

@Controller('geolocation')
@ApiTags('Geolocation')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiBearerAuth()
@ApiUnauthorizedResponse()
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Post('shop/owned')
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: 'Create shop Geolocation',
    operationId: 'createShopLocation',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async createShopLocation(
    @Body() dto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.createShopLocation(activeUser, dto);
  }

  @Patch('shop/owned')
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: 'Update shop Geolocation',
    operationId: 'updateShopLocation',
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async updateShopLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.updateShopLocation(activeUser, dto);
  }

  @Post('user/owned')
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Create user Geolocation',
    operationId: 'createUserLocation',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async createUserLocation(
    @Body() dto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.createUserLocation(activeUser, dto);
  }

  @Patch('user/owned')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Update user Geolocation',
    operationId: 'updateUserLocation',
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async updateUserLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.updateUserLocation(activeUser, dto);
  }

  @Delete('shop/owned')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: 'Delete shop Geolocation of current user',
    operationId: 'deleteShopGeolocation',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse()
  async deleteShopGeolocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.geolocationService.deleteShopGeolocation(activeUser);
    return;
  }

  @Delete('user/owned')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Delete user Geolocation of current user',
    operationId: 'deleteUserGeolocation',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse()
  async deleteUserGeolocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.geolocationService.deleteUserGeolocation(activeUser);
    return;
  }
}
