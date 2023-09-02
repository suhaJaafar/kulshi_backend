import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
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
import { AuthType } from '../iam/enums';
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
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';
import { ApiFile } from '../common/decorators/api-file.decorator';
import { ParseFilePipe } from '../common/pipes/parse-file-pipe/parse-file.pipe';

@Controller('banners')
@ApiTags('Banners')
@Auth(AuthType.Cookie, AuthType.Bearer)
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a banner', operationId: 'createBanner' })
  @ApiBody({ type: CreateBannerDto })
  @ApiCreatedResponse({
    description: 'Banner created successfully',
    type: Banner,
  })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @UseInterceptors(FileInterceptor('cover'))
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createBanner(
    @Body() createBannerDto: CreateBannerDto,
  ): Promise<Banner> {
    return await this.bannersService.create(createBannerDto);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiQuery({
    name: 'active',
    required: false,
    type: Boolean,
    description: 'Banner status (active or inactive)',
  })
  @ApiQuery({
    name: 'current',
    required: false,
    type: Boolean,
    description: 'Current running banners. Status is ignored if this is true',
  })
  @ApiOperation({ summary: 'Get banners', operationId: 'getBanners' })
  @ApiOkResponse({ type: [Banner] })
  async getBanners(
    @Query()
    queryParams: {
      active?: 'true' | 'false';
      current?: 'true' | 'false';
    },
  ): Promise<Banner[]> {
    const active = this.parseStringBoolean(queryParams.active);
    const current = this.parseStringBoolean(queryParams.current);
    return await this.bannersService.findAll({ active, current });
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get a banner by ID', operationId: 'getBannerById' })
  @ApiParam({ name: 'id', type: Number })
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
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Banner by id',
    operationId: 'updateBannerById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateBannerDto })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @UseInterceptors(
    FileInterceptor('cover'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  async updateBannerById(
    @Param('id') id: number,
    @Body() updateBannerDto: UpdateBannerDto,
  ): Promise<Banner> {
    return this.bannersService.updateBanner(id, updateBannerDto);
  }

  @Patch('image/by-id/:id')
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Banner image by id',
    operationId: 'updateBannerImageById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiFile({ description: 'Banner image', required: true })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('cover'))
  async updateBannerImageById(
    @Param('id') id: number,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
  ): Promise<Banner> {
    return this.bannersService.updateBannerImage(id, file);
  }

  @Delete('image/by-id/:id')
  @ApiCookieAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Remove Banner image by id',
    operationId: 'deleteBannerImageById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteBannerImageById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    try {
      await this.bannersService.deleteBannerImage(id);
    } catch (err) {
      console.error('ERROR:', err.message);
      throw new NotFoundException('Banner not found');
    }
  }

  @Delete('by-id/:id')
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Remove Banner by id',
    operationId: 'deleteBannerById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteBannerById(@Param('id', ParseIntPipe) id: number): Promise<void> {
    try {
      await this.bannersService.deleteBanner(id);
    } catch (err) {
      throw new NotFoundException('Banner not found');
    }
  }

  private parseStringBoolean(value?: string): boolean | undefined {
    if (value === undefined) return undefined;
    try {
      return JSON.parse(value);
    } catch (err) {
      throw new BadRequestException('Invalid query param');
    }
  }
}
