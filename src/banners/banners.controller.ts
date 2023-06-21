import {
  BadRequestException,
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
import {
  CreateBannerDto,
  CreateBannerFormDataDto,
} from './dto/create-banner.dto';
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
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import {
  UpdateBannerDto,
  UpdateBannerFormDataDto,
} from './dto/update-banner.dto';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';

@Controller('banners')
@ApiTags('Banners')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a banner', operationId: 'createBanner' })
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiBody({ type: CreateBannerDto })
  @ApiCreatedResponse({
    description: 'Banner created successfully',
    type: Banner,
  })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @UseInterceptors(FileInterceptor('cover'), FileValidatorInterceptor)
  async createBanner(
    @UploadedFile() cover: Express.Multer.File,
    @Body() createBannerDto: CreateBannerFormDataDto,
  ): Promise<Banner> {
    const dto: CreateBannerDto = {
      ...createBannerDto,
      active: createBannerDto.active === 'true',
      startAt: new Date(createBannerDto.startAt),
      expireAt: new Date(createBannerDto.expireAt),
      cover,
    };
    return await this.bannersService.create(dto);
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
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Banner by id',
    operationId: 'updateBannerById',
  })
  @Roles(UserRole.ADMIN)
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateBannerDto })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse({ description: 'Banner not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  @UseInterceptors(
    FileInterceptor('cover'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  async updateBannerById(
    @Param('id') id: number,
    @Body() updateBannerDto: UpdateBannerFormDataDto,
    @UploadedFile() cover: Express.Multer.File,
  ): Promise<Banner> {
    const { startAt, expireAt, active, ...formData } = updateBannerDto;
    const dto: UpdateBannerDto = {
      ...formData,
      active: updateBannerDto.active === 'true',
      cover,
    };
    if (active !== undefined) dto.active = active === 'true';
    if (startAt !== undefined) dto.startAt = new Date(startAt);
    if (expireAt !== undefined) dto.expireAt = new Date(expireAt);
    return this.bannersService.updateBanner(id, dto);
  }

  @Delete('by-id/:id')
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
  async deleteBannerById(@Param('id') id: number): Promise<void> {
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
