import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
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
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { FindAllOptions } from './banners.service';

@Controller('banners')
@ApiTags('Banners')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Roles(UserRole.ADMIN)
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
  ): Promise<Banner> {
    return await this.bannersService.create(createBannerDto, coverImage);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get banners', operationId: 'getBanners' })
  @ApiOkResponse({
    description: 'Banners fetched successfully',
    type: [Banner],
  })
  async getBanners(
    @Query() options: FindAllOptions = { active: true },
  ): Promise<Banner[]> {
    const banners = await this.bannersService.findAll(options);
    return banners;
  }

  @Get('by-id/:id')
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
  @Roles(UserRole.ADMIN)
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
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Remove Banner by id',
    operationId: 'removeBanner',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteBanner(@Param('id') id: number): Promise<void> {
    try {
      await this.bannersService.deleteBanner(id);
    } catch (err) {
      throw new NotFoundException('Banner not found');
    }
  }
}
