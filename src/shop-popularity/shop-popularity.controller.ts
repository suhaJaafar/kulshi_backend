import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ShopPopularityService } from './shop-popularity.service';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { ShopPopularity } from './entities/shop-popularity.entity';

@Controller('shop-popularity')
@ApiTags('Shop Popularity')
export class ShopPopularityController {
  constructor(private readonly shopPopularityService: ShopPopularityService) {}

  @Get(':id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get Shop Popularity by id',
    operationId: 'getShopPopularityById',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: ShopPopularity })
  @ApiNotFoundResponse({ description: 'ShopPopularity not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async getShopPopularityById(
    @Param('id') id: string,
  ): Promise<ShopPopularity> {
    const shopPopularity =
      await this.shopPopularityService.getShopPopularityById(id);

    if (!shopPopularity) {
      throw new NotFoundException('ShopPopularity not found');
    }

    return shopPopularity;
  }
}
