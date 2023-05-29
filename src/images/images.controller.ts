import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ImagesService } from './images.service';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiNoContentResponse,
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
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all images', operationId: 'getImages' })
  @ApiOkResponse({ type: [Image] })
  getImages() {
    return this.imagesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get image by id', operationId: 'getImageById' })
  @ApiOkResponse({ type: Image })
  @ApiBadRequestResponse({ description: 'Bad request' })
  getImageById(@Param('id', ParseIntPipe) id: number) {
    return this.imagesService.findOneById(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete image by id',
    operationId: 'removeImageById',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Bad request' })
  async removeImageById(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.imagesService.remove(id);
  }
}
