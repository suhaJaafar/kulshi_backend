import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ShopsService } from 'src/shops/shops.service';
import { PopularityService } from './popularity.service';
import { ServicesService } from 'src/services/services.service';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Popularity } from './entities/popularity.entity';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';

@Controller('popularity')
@ApiTags('Popularity')
export class PopularityController {
  constructor(
    private readonly popularityService: PopularityService,
    private readonly shopService: ShopsService,
    // private readonly serviceService: ServicesService,
  ) {}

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
