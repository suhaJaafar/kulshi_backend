import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ImagesService } from './images.service';
import { CreateImageDto } from './dto/create-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Image } from './entities/image.entity';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';

@Controller('images')
@ApiTags('Images')
@Auth(AuthType.Cookie)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post()
  @ApiOperation({ summary: 'Create image', operationId: 'createImage' })
  @ApiCreatedResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  createImage(@Body() createImageDto: CreateImageDto) {
    return this.imagesService.create(createImageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all images', operationId: 'getAllImages' })
  @ApiOkResponse({ type: [Image] })
  getAllImages() {
    return this.imagesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get image by id', operationId: 'getImageById' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  getImageById(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update image by id', operationId: 'updateImage' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  updateImage(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateImageDto: UpdateImageDto,
  ) {
    return this.imagesService.update(+id, updateImageDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete image by id', operationId: 'removeImage' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  removeImage(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.remove(+id);
  }
}
