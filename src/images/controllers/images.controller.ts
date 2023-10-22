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
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { ImagesService } from "@app/services/images.service";
import { KulImage } from "@app/entities/kul-image.entity";
import { AuthType, ImageOwnerType, UserRole } from "@app/enums";
import { ApiFile, Auth, Roles } from "@app/decorators";
import { CreateCategoryImageDto } from "@app/dto/create-category-image.dto";
import { UpdateImageDto } from "@app/dto/update-image.dto";
import { ParseFilePipe } from "@app/pipes";
import { FileValidatorInterceptor } from "@app/interceptors";
import {
  FindImagesQueryDto,
  FindManyImagesDto,
} from "@app/dto/find-images-query.dto";

@Controller("images")
@ApiTags("Images")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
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
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  createCategoryImage(
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @Body() { file: _, ...createImageDto }: CreateCategoryImageDto,
  ) {
    return this.imagesService.create({
      ...createImageDto,
      file,
      ownerType: ImageOwnerType.CATEGORY,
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
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  updateImageById(
    @Param("id", ParseIntPipe) id: number,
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

  @Get("by-id/:id")
  @ApiOperation({ summary: "Get image by ID", operationId: "getImageById" })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: KulImage })
  @ApiBadRequestResponse()
  async getImageById(@Param("id", ParseIntPipe) id: number) {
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
  @ApiNoContentResponse()
  @ApiBadRequestResponse()
  async removeImageById(@Param("id", ParseIntPipe) id: number): Promise<void> {
    await this.imagesService.remove(id);
    return;
  }
}
