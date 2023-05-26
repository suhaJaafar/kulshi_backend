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

@Controller('images')
@ApiTags('Images')
@Auth(AuthType.Cookie)
@ApiCookieAuth()
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post()
  @ApiOperation({ summary: 'Create image', operationId: 'create' })
  @ApiCreatedResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  create(@Body() createImageDto: CreateImageDto) {
    return this.imagesService.create(createImageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all images', operationId: 'findAll' })
  @ApiOkResponse({ type: [Image] })
  findAll() {
    return this.imagesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get image by id', operationId: 'findOne' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update image by id', operationId: 'update' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateImageDto: UpdateImageDto,
  ) {
    return this.imagesService.update(+id, updateImageDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete image by id', operationId: 'remove' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.remove(+id);
  }
}
