import {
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
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';
import { ApiFile } from '../common/decorators/api-file.decorator';
import {
  FindBannersQueryDto,
  FindManyBannersDto,
} from './dto/find-banners-query.dto';
import { CreateBannerDto } from './dto/create-banner.dto';

@Controller('banners')
@ApiTags('Banners')
@Auth(AuthType.Cookie, AuthType.Bearer)
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'), FileValidatorInterceptor)
  @ApiCookieAuth()
  @ApiFile({ description: 'Banner cover image', required: true })
  @ApiBody({ type: CreateBannerDto })
  @ApiOperation({ summary: 'Create a banner', operationId: 'createBanner' })
  @ApiCreatedResponse({ type: Banner })
  @ApiUnauthorizedResponse()
  @ApiBadRequestResponse()
  createBanner(
    @UploadedFile() file: Express.Multer.File,
    @Body() { file: _, ...createBannerDto }: CreateBannerDto,
  ): Promise<Banner> {
    return this.bannersService.create({ file, ...createBannerDto });
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get banners', operationId: 'getBanners' })
  @ApiOkResponse({ type: FindManyBannersDto })
  async getBanners(
    @Query() params: FindBannersQueryDto,
  ): Promise<FindManyBannersDto> {
    return await this.bannersService.findAll(params);
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get a banner by ID', operationId: 'getBannerById' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse()
  async getBannerById(@Param('id', ParseIntPipe) id: number): Promise<Banner> {
    const banner = await this.bannersService.findOneById(id);
    if (!banner) throw new NotFoundException();
    return banner;
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: 'Banner cover image', required: false })
  @ApiBody({ type: UpdateBannerDto })
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Update Banner by ID',
    operationId: 'updateBannerById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Banner })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async updateBannerById(
    @UploadedFile() file: Express.Multer.File,
    @Param('id', ParseIntPipe) id: number,
    @Body() { file: _, ...updateBannerDto }: UpdateBannerDto,
  ): Promise<Banner> {
    return this.bannersService.updateBanner(id, { file, ...updateBannerDto });
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Remove Banner by ID',
    operationId: 'deleteBannerById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async deleteBannerById(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bannersService.deleteBanner(id);
    return;
  }
}
