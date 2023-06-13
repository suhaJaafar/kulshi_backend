import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateBannerDto } from './dto/create-banner.dto';
import { BannersService } from './banners.service';
import { Banner } from './entities/banner.entity';
import { AuthType } from 'src/iam/enums';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ApiFile } from 'src/common/decorators/api-file.decorator';

@Controller('banners')
@ApiTags('Banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Create a banner', operationId: 'createBanner' })
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiBody({ type: CreateBannerDto })
  @ApiCreatedResponse({
    description: 'Banner created successfully',
    type: Banner,
  })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @UseInterceptors(FileInterceptor('cover'))
  async createBanner(
    @UploadedFile() coverImage: Express.Multer.File,
    @Body() createBannerDto: CreateBannerDto,
  ) {
    const createdBanner = await this.bannersService.create(
      createBannerDto,
      coverImage,
    );
    return { message: 'Banner created successfully', data: createdBanner };
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all banners', operationId: 'getBanners' })
  @ApiOkResponse({
    description: 'Banners fetched successfully',
    type: [Banner],
  })
  async getAllBanners(): Promise<Banner[]> {
    const allBanners = await this.bannersService.findAll();
    return allBanners;
  }

  @Get('active')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get all active banners',
    operationId: 'getActiveBanners',
  })
  @ApiOkResponse({
    description: 'Active banners fetched successfully',
    type: [Banner],
  })
  async getActiveBanners(): Promise<Banner[]> {
    const activeBanners = await this.bannersService.findAll(true);
    return activeBanners;
  }

  @Get(':id')
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get a banner by ID', operationId: 'getBannerById' })
  @ApiOkResponse({ description: 'Banner fetched successfully', type: Banner })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  async getBannerById(@Param('id') id: number): Promise<Banner> {
    const banner = await this.bannersService.findOneById(id);
    if (!banner) {
      throw new NotFoundException('Banner not found');
    }
    return banner;
  }

  @Patch('by-id/:id')
  @ApiOperation({
    summary: 'Update Banner by id',
    operationId: 'updateBanner',
  })
  @Auth(AuthType.None)
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateBannerDto })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  @UseInterceptors(FileInterceptor('cover'))
  async updateBanner(
    @Param('id') id: number,
    @Body() updateBannerDto: UpdateBannerDto,
    @UploadedFile() coverImage: Express.Multer.File,
  ): Promise<Banner> {
    return this.bannersService.updateBanner(id, updateBannerDto, coverImage);
  }

  @Delete('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Remove Banner by id',
    operationId: 'removeBanner',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  //   @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteBanner(@Param('id') id: number): Promise<void> {
    try {
      await this.bannersService.deleteBanner(id);
    } catch (err) {
      throw new NotFoundException('Banner not found');
    }
  }

  //   @Delete('by-id/:id')
  //   @Auth(AuthType.Cookie, AuthType.Bearer)
  //   @Roles(UserRole.ADMIN)
  //   @ApiBearerAuth()
  //   @ApiOperation({
  //     summary: 'Remove category by id',
  //     operationId: 'removeCategory',
  //   })
  //   @ApiParam({ name: 'id', type: Number })
  //   @ApiNoContentResponse()
  //   @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  //   @ApiNotFoundResponse({ description: 'Category not found' })
  //   @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  //   removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
  //     return this.categoriesService.removeById(id);
  //   }
}
