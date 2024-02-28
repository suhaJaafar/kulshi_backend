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
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { ImagesService } from "@app/services/images.service";
import { KulImage } from "@app/entities/kul-image.entity";
import { AuthType, ImageOwnerType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiFile,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { CreateCategoryImageDto } from "@app/dto/create-category-image.dto";
import { UpdateImageDto } from "@app/dto/update-image.dto";
import { ParseFileGenericPipe, ParseIntGenericPipe } from "@app/pipes";
import { FileValidatorInterceptor } from "@app/interceptors";
import {
  FindImagesQueryDto,
  FindManyImagesDto,
} from "@app/dto/find-images-query.dto";
import { CreateImagesDto } from "@app/dto/create-image.dto";
import { ShopImageDto } from "@app/dto/shop-image.dto";

@Controller("images")
@ApiTags(Tag.Images)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiInternalServerErrorGenericResponse()
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post("category")
  @UseInterceptors(FileInterceptor("file"), FileValidatorInterceptor)
  @ApiFile({ description: "Image to upload", required: true })
  @ApiBody({ type: CreateCategoryImageDto })
  @ApiOperation({
    summary: "Create category image",
    operationId: "createCategoryImage",
  })
  @ApiCreatedResponse({ type: KulImage })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  createCategoryImage(
    @UploadedFile(ParseFileGenericPipe) file: Express.Multer.File,
    @Body() { file: _, ...createImageDto }: CreateCategoryImageDto,
  ) {
    return this.imagesService.create({
      ...createImageDto,
      file,
      ownerType: ImageOwnerType.CATEGORY,
    });
  }

  createChatImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() { files: _, ...dto }: CreateImagesDto,
  ) {
    return this.imagesService.createMultiple({
      ...dto,
      files,
      ownerType: ImageOwnerType.CHAT,
    });
  }

  @Patch("by-id/:id")
  @ApiOperation({
    summary: "Update image by ID",
    operationId: "updateImageById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateImageDto })
  @ApiOkResponse({ type: KulImage })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  updateImageById(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateImageDto: UpdateImageDto,
  ) {
    return this.imagesService.update(id, updateImageDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all images", operationId: "getImages" })
  @ApiOkResponse({ type: FindManyImagesDto })
  getImages(@Query() params: FindImagesQueryDto) {
    return this.imagesService.findAll(params);
  }

  @Get("own/shop")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get all images of own shop",
    operationId: "getOwnShopImages",
  })
  @ApiOkResponse({ type: ShopImageDto, isArray: true })
  getOwnShopImages(
    @ActiveUser() user: ActiveUserData,
  ): Promise<ShopImageDto[]> {
    return this.imagesService.getOwnShopImages(user);
  }

  @Get("by-id/:id")
  @ApiOperation({ summary: "Get image by ID", operationId: "getImageById" })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: KulImage })
  @ApiBadRequestGenericResponse()
  async getImageById(@Param("id", ParseIntGenericPipe) id: number) {
    const image = await this.imagesService.findOneById(id);
    if (!image) throw new NotFoundException();
    return image;
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete image by ID",
    operationId: "removeImageById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeImageById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.imagesService.remove(id);
    return;
  }
}
