import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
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
import { Shop } from 'src/shops/entities/shop.entity';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { UUID } from 'crypto';
import { User } from 'src/users/entities/user.entity';
import { UpdateGeolocationDto } from './dto/update-geolocation.dto';

@Controller('geolocation')
@ApiTags('Geolocation')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Post(':shopId/addLocationForShop')
  @ApiOperation({
    summary: 'Create Geolocation To Shop',
    operationId: 'createGeolocationShop',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async addLocationToShop(
    @Param('shopId') shopId: UUID,
    @Body() createGeolocationDto: CreateGeolocationDto,
  ): Promise<Shop> {
    return this.geolocationService.addLocationToShop(
      shopId,
      createGeolocationDto,
    );
  }

  @Post(':userId/addLocationForUser')
  @ApiOperation({
    summary: 'Create Geolocation To User',
    operationId: 'createGeolocationUser',
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: KulGeolocation })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async addLocationToUser(
    @Param('userId') userId: UUID,
    @Body() createGeolocationDto: CreateGeolocationDto,
  ): Promise<User> {
    return this.geolocationService.addLocationToUser(
      userId,
      createGeolocationDto,
    );
  }

  @Patch(':shopId/updateLocationForShop')
  @ApiOperation({
    summary: 'Update Geolocation For Shop',
    operationId: 'updateGeolocationShop',
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: Shop })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async updateGeolocationForShop(
    @Param('shopId') shopId: UUID,
    @Body() updateGeolocationDto: UpdateGeolocationDto,
  ): Promise<Shop> {
    return this.geolocationService.updateGeolocationForShop(
      shopId,
      updateGeolocationDto,
    );
  }

  @Patch(':userId/updateLocationForUser')
  @ApiOperation({
    summary: 'Update Geolocation For User',
    operationId: 'updateGeolocationUser',
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: User })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async updateGeolocationForUser(
    @Param('userId') userId: UUID,
    @Body() updateGeolocationDto: UpdateGeolocationDto,
  ): Promise<User> {
    return this.geolocationService.updateGeolocationForUser(
      userId,
      updateGeolocationDto,
    );
  }
}
