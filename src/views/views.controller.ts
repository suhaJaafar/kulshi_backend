import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { GetShopViewDto } from './dto/get-shop-view.dto';
import { GetSserviceViewDto } from './dto/get-service-view-dto';
import { parseStringDate } from 'src/common/utils/parsers.util';
import { ViewService } from './views.service';
import { GetBundleViewDto } from './dto/get-bundle-view.dto';
import { GetCategoryViewDto } from './dto/get-category-view.dto';

@Controller('view')
@ApiTags('View')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
export class ViewController {
  constructor(private readonly viewService: ViewService) {}

  @Get('shop/:id')
  @ApiOkResponse({ type: GetShopViewDto })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  getShopView(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('from') from: string,
  ): Promise<GetShopViewDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.viewService.getShopViews(id, date);
  }

  @Get('service/:id')
  @ApiOkResponse({ type: GetSserviceViewDto })
  @ApiParam({ name: 'id', type: Number })
  getServiceView(
    @Param('id', ParseIntPipe) id: number,
    @Query('from') from: string,
  ): Promise<GetSserviceViewDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.viewService.getServiceViews(id, date);
  }

  @Get('bundle/:id')
  @ApiOkResponse({ type: GetBundleViewDto })
  @ApiParam({ name: 'id', type: Number })
  getBundleView(
    @Param('id', ParseIntPipe) id: number,
    @Query('from') from: string,
  ): Promise<GetBundleViewDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.viewService.getBundleViews(id, date);
  }

  @Get('category/:id')
  @ApiOkResponse({ type: GetCategoryViewDto })
  @ApiParam({ name: 'id', type: Number })
  getCategoryView(
    @Param('id', ParseIntPipe) id: number,
    @Query('from') from: string,
  ): Promise<GetCategoryViewDto> {
    const date: Date = parseStringDate({ value: from });
    if (typeof date === 'string') {
      throw new BadRequestException('Invalid from date');
    }
    return this.viewService.getCategoryViews(id, date);
  }

  @Get(':id/weekly/views/shops')
  @ApiParam({ name: 'id', type: String })
  async getWeeklyShopViews(
    @Param('id') shopId: string,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.viewService.getWeeklyShopViews(shopId);
    return { weeklyViews };
  }

  @Get(':id/weekly/views/services')
  @ApiParam({ name: 'id', type: Number })
  async getWeeklyServiceViews(
    @Param('id') serviceId: number,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.viewService.getWeeklyServiceViews(serviceId);
    return { weeklyViews };
  }

  @Get(':id/weekly/views/bundles')
  @ApiParam({ name: 'id', type: Number })
  async getWeeklyBundleViews(
    @Param('id') bundleId: number,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews = await this.viewService.getWeeklyBundleViews(bundleId);
    return { weeklyViews };
  }

  @Get(':id/weekly/views/categories')
  @ApiParam({ name: 'id', type: Number })
  async getWeeklycategoryViews(
    @Param('id') categoryId: number,
  ): Promise<{ weeklyViews: number }> {
    const weeklyViews =
      await this.viewService.getWeeklyCategoryViews(categoryId);
    return { weeklyViews };
  }
}
