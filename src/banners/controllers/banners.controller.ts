import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { BannersService } from "@app/services/banners.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ApiBadRequestGenericResponse,
  ApiFile,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { UpdateBannerDto } from "@app/dto/update-banner.dto";
import { FileValidatorInterceptor } from "@app/interceptors";
import {
  FindBannersQueryDto,
  FindManyBannersDto,
} from "@app/dto/find-banners-query.dto";
import { CreateBannerDto } from "@app/dto/create-banner.dto";
import { ParseFileGenericPipe, ParseIntGenericPipe } from "@app/pipes";
import { BannerDto } from "@app/dto/banner.dto";

@Controller("banners")
@ApiTags(Tag.Banners)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiInternalServerErrorGenericResponse()
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Roles(UserRole.Admin)
  @UseInterceptors(FileInterceptor("file"))
  @ApiFile({ description: "Banner cover image", required: true })
  @ApiBody({ type: CreateBannerDto })
  @ApiOperation({ summary: "Create a banner", operationId: "createBanner" })
  @ApiCreatedResponse({ type: BannerDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  createBanner(
    @UploadedFile(ParseFileGenericPipe) file: Express.Multer.File,
    @Body() { file: _, ...createBannerDto }: CreateBannerDto,
  ): Promise<BannerDto> {
    return this.bannersService.create({ file, ...createBannerDto });
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get banners", operationId: "getBanners" })
  @ApiOkResponse({ type: FindManyBannersDto })
  async getBanners(
    @Query() params: FindBannersQueryDto,
  ): Promise<FindManyBannersDto> {
    return await this.bannersService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get a banner by ID", operationId: "getBannerById" })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: BannerDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getBannerById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<BannerDto> {
    const banner = await this.bannersService.findOneById(id);
    if (!banner) throw new NotFoundException();
    return banner;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Admin)
  @UseInterceptors(
    FileInterceptor("file"),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: "Banner cover image", required: false })
  @ApiBody({ type: UpdateBannerDto })
  @ApiOperation({
    summary: "Update Banner by ID",
    operationId: "updateBannerById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: BannerDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateBannerById(
    @UploadedFile() file: Express.Multer.File,
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() { file: _, ...updateBannerDto }: UpdateBannerDto,
  ): Promise<BannerDto> {
    return this.bannersService.updateBanner(id, { file, ...updateBannerDto });
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Remove Banner by ID",
    operationId: "deleteBannerById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  async deleteBannerById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.bannersService.deleteBanner(id);
    return;
  }
}
