import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ArchivesService } from './archives.service';
import { CreateArchiveDto } from './dto/create-archive.dto';
import { UpdateArchiveDto } from './dto/update-archive.dto';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiHeader,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  OmitType,
} from '@nestjs/swagger';
import { Archive } from './entities/archive.entity';
import { SupportedLanguages } from '../common/enums';
import { Request } from 'express';
import { isEnum } from 'class-validator';

@Controller('archives')
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags('Archives')
export class ArchivesController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Post()
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create an archive', operationId: 'createArchive' })
  @ApiBody({ type: CreateArchiveDto })
  @ApiCreatedResponse({ type: Archive })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  create(@Body() createArchiveDto: CreateArchiveDto) {
    return this.archivesService.create(createArchiveDto);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all archives', operationId: 'getAllArchives' })
  @ApiOkResponse({ type: [OmitType(Archive, ['content'])] })
  findAll() {
    return this.archivesService.findAll();
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get an archive by id',
    operationId: 'getArchiveById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Archive })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.archivesService.findOne(+id);
  }

  @Get('by-slug/:slug')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get an archive by slug',
    operationId: 'getArchiveBySlug',
  })
  @ApiParam({ name: 'slug', type: String })
  @ApiHeader({ name: 'Accept-Language', description: 'Language code' })
  @ApiOkResponse({ type: Archive })
  findOneBySlug(@Param('slug') slug: string, @Req() req: Request) {
    let lang = req.header('Accept-Language') as SupportedLanguages;
    if (!isEnum(lang, SupportedLanguages)) {
      lang = SupportedLanguages.AR;
    }
    return this.archivesService.findOneBySlug(slug, lang);
  }

  @Patch('by-id/:id')
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update an archive',
    operationId: 'updateArchiveById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateArchiveDto })
  @ApiOkResponse({ type: Archive })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateArchiveDto: UpdateArchiveDto,
  ) {
    return this.archivesService.update(id, updateArchiveDto);
  }

  @Delete('by-id/:id')
  @ApiCookieAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Delete an archive',
    operationId: 'deleteArchiveById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.archivesService.remove(id);
  }
}
