import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ReviewShopRequestDto } from '../dto/review-shop-request.dto';
import { ShopRequest } from '../../shop-request/entities/shop-request.entity';
import { ShopRequestsService } from '../../shop-request/shop-requests.service';
import {
  FindManyShopRequestsDto,
  FindShopRequestsQueryDto,
} from '../dto/find-shop-requests-query.dto';
import { UpdateShopRequestDto } from '../../shop-request/dto/update-shop-request.dto';

@Controller('admin/shop-requests')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiTags('Shop Requests Admin')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
export class ShopRequestsAdminController {
  constructor(private readonly shopRequestsService: ShopRequestsService) {}

  @Post('review/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: 'Review shop request',
    operationId: 'reviewShopRequest',
  })
  @ApiBody({ type: ReviewShopRequestDto })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse()
  async reviewShopRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewShopRequestDto,
  ): Promise<void> {
    return this.shopRequestsService.reviewShopRequest(id, dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update shop request as admin',
    operationId: 'updateShopRequestAsAdmin',
  })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateShopRequestDto })
  async updateShopRequestAsAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateShopRequestDto,
  ): Promise<ShopRequest> {
    return this.shopRequestsService.update(id, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all shop requests',
    operationId: 'getAllShopRequests',
  })
  @ApiOkResponse({ type: FindManyShopRequestsDto })
  async getAllShopRequests(
    @Query() params: FindShopRequestsQueryDto = {},
  ): Promise<FindManyShopRequestsDto> {
    return this.shopRequestsService.findAll(params);
  }

  @Get('by-id/:id')
  @ApiOperation({
    summary: 'Get shop request by ID',
    operationId: 'getShopRequestById',
  })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse()
  async getShopRequestById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ShopRequest> {
    const shopRequest = await this.shopRequestsService.findOneById(id);
    if (!shopRequest) throw new NotFoundException();
    return shopRequest;
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete shop request by ID',
    operationId: 'deleteShopRequestById',
  })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse()
  async deleteShopRequestById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.shopRequestsService.delete(id);
  }
}
