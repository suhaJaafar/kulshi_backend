import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { PopularityService } from './popularity.service';
import { ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { GetShopPopularityDto } from './dto/get-shop-popularity.dto';
import { PopularityFrequency } from './enum';
import { number } from 'joi';
import { GetSservicePopularityDto } from './dto/get-service-popularity-dto';

@Controller('popularity')
@ApiTags('Popularity')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
export class PopularityController {
  constructor(private readonly popularityService: PopularityService) {}

  @Get('shop/:id')
  @ApiOkResponse({ type: GetShopPopularityDto })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiQuery({ enum: PopularityFrequency, required: false })
  getShopPopularity(
    @Param('id', ParseUUIDPipe) id: string,
    @Query(
      'frequency',
      new ParseEnumPipe(PopularityFrequency, { optional: true }),
    )
    frequency: PopularityFrequency = PopularityFrequency.Total,
  ): Promise<GetShopPopularityDto> {
    return this.popularityService.getShopViews(id, frequency);
  }

  @Get('service/:id')
  @ApiOkResponse({ type: GetSservicePopularityDto })
  @ApiParam({ name: 'id', type: number })
  @ApiQuery({ enum: PopularityFrequency, required: false })
  getServicePopularity(
    @Param('id', ParseUUIDPipe) id: number,
    @Query(
      'frequency',
      new ParseEnumPipe(PopularityFrequency, { optional: true }),
    )
    frequency: PopularityFrequency = PopularityFrequency.Total,
  ): Promise<GetShopPopularityDto> {
    return this.popularityService.getServiceViews(id, frequency);
  }
  /////////////////////////////////////////////
  @Get(':id/weekly-views-shops')
  async getWeeklyShopViews(
    @Param('id') shopId: string,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.popularityService.getWeeklyShopViews(shopId);
    return { weeklyViews };
  }
  ////////////////////////////////////////////
  @Get(':id/weekly-views-services')
  async getWeeklyServiceViews(
    @Param('id') serviceId: number,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.popularityService.getWeeklyServiceViews(
      serviceId,
    );
    return { weeklyViews };
  }
}
