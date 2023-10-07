import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { UserRole } from 'src/users/enums';
import { ShopRequestsService } from './shop-requests.service';
import { CreateShopRequestDto } from './dto/create-shop-request.dto';
import { ShopRequest } from './entities/shop-request.entity';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { UpdateShopRequestDto } from './dto/update-shop-request.dto';

@Controller('shop-request')
@ApiTags('Shop Request')
@Roles(UserRole.USER)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiBearerAuth()
@ApiUnauthorizedResponse()
export class ShopRequestsController {
  constructor(private readonly requestShopService: ShopRequestsService) {}
  @Post()
  @ApiOperation({
    summary: 'Create shop request',
    operationId: 'createShopRequest',
  })
  @ApiBody({ type: CreateShopRequestDto })
  @ApiCreatedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async create(
    @Body() createShopRequestDto: CreateShopRequestDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    return this.requestShopService.create(createShopRequestDto, activeUser);
  }

  @Patch()
  @ApiOperation({
    summary: 'Update shop request',
    operationId: 'updateShopRequest',
  })
  @ApiBody({ type: UpdateShopRequestDto })
  @ApiAcceptedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async update(
    @Body() updateShopRequestDto: UpdateShopRequestDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    return this.requestShopService.updateOwnShopRequest(
      activeUser,
      updateShopRequestDto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get own shop request',
    operationId: 'getOwnShopRequest',
  })
  @ApiAcceptedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async getOwnShopRequest(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    const shopRequest = await this.requestShopService.findSelf(activeUser);
    if (!shopRequest) throw new NotFoundException();
    return shopRequest;
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete own shop request',
    operationId: 'deleteOwnShopRequest',
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async deleteOwnShopRequest(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    return this.requestShopService.deleteOwnShopRequest(activeUser);
  }
}
