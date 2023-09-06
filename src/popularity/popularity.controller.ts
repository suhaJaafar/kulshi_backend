import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ShopsService } from 'src/shops/shops.service';
import { PopularityService } from './popularity.service';
import { ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Popularity } from './entities/popularity.entity';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { GetShopPopularityDto } from './dto/get-shop-popularity.dto';

export enum PopularityFrequency {
  Day = 'Day',
  Week = 'Week',
  Month = 'Month',
  Year = 'Year',
  Total = 'Total',
}

@Controller('popularity')
@ApiTags('Popularity')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
export class PopularityController {
  constructor(
    private readonly popularityService: PopularityService,
    private readonly shopService: ShopsService, // private readonly serviceService: ServicesService,
  ) {}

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

  @Get(':type/:id/total-views')
  @Auth(AuthType.None)
  @ApiOkResponse({ type: Popularity })
  @ApiParam({ name: 'type', enum: ['shop', 'service'], type: String })
  @ApiParam({ name: 'id', type: String })
  async getTotalViews(
    @Param('type') type: 'shop' | 'service',
    @Param('id') id: string,
  ): Promise<{ viewsTotal: number }> {
    let target;

    if (type === 'shop') {
      target = await this.shopService.findOneById(id);
    } else if (type === 'service') {
      const serviceId = parseInt(id, 10);

      if (isNaN(serviceId)) {
        return { viewsTotal: 0 };
      }

      // target = await this.serviceService.findServiceById(serviceId);
    }

    if (!target) {
      return { viewsTotal: 0 };
    }

    const viewsTotal = await this.popularityService.getToViewsTotal(target);
    return { viewsTotal };
  }

  @Get(':type/:id/historical-weekly-views')
  @Auth(AuthType.None)
  async getHistoricalWeeklyViews(
    @Param('type') type: 'shop' | 'service',
    @Param('id') id: string,
    @Query('numberOfWeeks', ParseIntPipe) numberOfWeeks: number = 4,
  ): Promise<{ weekStartDate: Date; weeklyViews: number }[]> {
    let target;

    if (type === 'shop') {
      target = await this.shopService.findOneById(id);
    } else if (type === 'service') {
      const serviceId = parseInt(id, 10);

      if (isNaN(serviceId)) {
        return [];
      }

      // target = await this.serviceService.findServiceById(serviceId);
    }

    if (!target) {
      return [];
    }

    const historicalWeeklyViews = await this.popularityService.getWeeklyViews(
      target,
      numberOfWeeks,
    );
    return historicalWeeklyViews;
  }
}
