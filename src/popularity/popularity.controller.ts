import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { PopularityService } from './popularity.service';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { GetShopPopularityDto } from './dto/get-shop-popularity.dto';
import { GetSservicePopularityDto } from './dto/get-service-popularity-dto';
import { parseStringDate } from 'src/common/utils/parsers.util';

@Controller('popularity')
@ApiTags('Popularity')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
export class PopularityController {
  constructor(private readonly popularityService: PopularityService) {}

  @Get('shop/:id')
  @ApiOkResponse({ type: GetShopPopularityDto })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  getShopPopularity(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('from') from: string,
  ): Promise<GetShopPopularityDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.popularityService.getShopViews(id, date);
  }

  @Get('service/:id')
  @ApiOkResponse({ type: GetSservicePopularityDto })
  @ApiParam({ name: 'id', type: Number })
  getServicePopularity(
    @Param('id', ParseIntPipe) id: number,
    @Query('from') from: string,
  ): Promise<GetSservicePopularityDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.popularityService.getServiceViews(id, date);
  }

  @Get(':id/weekly-views-shops')
  async getWeeklyShopViews(
    @Param('id') shopId: string,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.popularityService.getWeeklyShopViews(shopId);
    return { weeklyViews };
  }

  @Get(':id/weekly-views-services')
  async getWeeklyServiceViews(
    @Param('id') serviceId: number,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews =
      await this.popularityService.getWeeklyServiceViews(serviceId);
    return { weeklyViews };
  }
}
