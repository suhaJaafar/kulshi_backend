import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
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

@Controller('geolocation')
@ApiTags('Geolocation')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Post('shop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update Geolocation To Shop',
    operationId: 'updateLocationToShop',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async updateLocationToShop(
    @Body() createGeolocationDto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.updateLocationToShop(
      activeUser,
      createGeolocationDto,
    );
  }

  @Post('self')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update Geolocation to current user',
    operationId: 'updateLocationToUser',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse()
  async updateLocationToUser(
    @Body() createGeolocationDto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<KulGeolocation> {
    return this.geolocationService.updateLocationToUser(
      activeUser,
      createGeolocationDto,
    );
  }

  @Delete('shop')
  @HttpCode(HttpStatus.NO_CONTENT)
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

  @Delete('self')
  @HttpCode(HttpStatus.NO_CONTENT)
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
