import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ImagesService } from './images.service';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { KulImage } from './entities/kul-image.entity';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import { ImageOwnerType } from './enums';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiFile } from '../common/decorators/api-file.decorator';
import { CreateCategoryImageDto } from './dto/create-category-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { ParseFilePipe } from '../common/pipes/parse-file-pipe/parse-file.pipe';

@Controller('images')
@ApiTags('Images')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('category')
  @ApiOperation({
    summary: 'Upload image for category',
    operationId: 'addCategoryImage',
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiBody({ type: CreateCategoryImageDto })
  @ApiCreatedResponse({ type: KulImage })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  addCategoryImage(
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @Body() createImageDto: CreateCategoryImageDto,
  ) {
    let keywords: string[] = [];
    if (createImageDto.keywords) {
      keywords = (createImageDto.keywords as any as string).split(',');
    }
    return this.imagesService.create({
      alt: createImageDto.alt,
      keywords,
      file,
      ownerType: ImageOwnerType.CATEGORY,
    });
  }

  @Patch('by-id/:id')
  @ApiOperation({
    summary: 'Update image by id',
    operationId: 'updateImageById',
  })
  @ApiParam({ name: 'id', type: 'number', required: true })
  @ApiBody({ type: UpdateImageDto })
  @ApiOkResponse({ type: KulImage })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  updateImageById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateImageDto: UpdateImageDto,
  ) {
    return this.imagesService.update(id, updateImageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all images', operationId: 'getImages' })
  @ApiOkResponse({ type: [KulImage] })
  getImages(
    @Query('ownerType', new ParseEnumPipe(ImageOwnerType))
    ownerType: ImageOwnerType,
  ) {
    return this.imagesService.findAll(ownerType);
  }

  @Get('by-id/:id')
  @ApiOperation({ summary: 'Get image by id', operationId: 'getImageById' })
  @ApiParam({ name: 'id', type: 'number', required: true })
  @ApiOkResponse({ type: KulImage })
  @ApiBadRequestResponse({ description: 'Bad request' })
  getImageById(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.findOneById(id);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete image by id',
    operationId: 'removeImageById',
  })
  @ApiParam({ name: 'id', type: 'number', required: true })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Bad request' })
  async removeImageById(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.imagesService.remove(id);
  }
}
