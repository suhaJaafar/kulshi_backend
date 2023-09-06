import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
} from '@nestjs/swagger';
import { Archive } from './entities/archive.entity';
import { SupportedLanguages } from '../common/enums';
import { isEnum } from 'class-validator';
import {
  FindArchivesQueryDto,
  FindManyArchivesDto,
} from './dto/find-archives-query.dto';

@Controller('archives')
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags('Archives')
export class ArchivesController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create an archive', operationId: 'createArchive' })
  @ApiBody({ type: CreateArchiveDto })
  @ApiCreatedResponse({ type: Archive })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  create(@Body() createArchiveDto: CreateArchiveDto) {
    return this.archivesService.create(createArchiveDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get all archives', operationId: 'getAllArchives' })
  @ApiOkResponse({ type: FindManyArchivesDto })
  findAll(@Query() params: FindArchivesQueryDto): Promise<FindManyArchivesDto> {
    return this.archivesService.findAll(params);
  }

  @Get('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Get an archive by ID',
    operationId: 'getArchiveById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Archive })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const archive = await this.archivesService.findOneById(+id);
    if (!archive) throw new NotFoundException();
    return archive;
  }

  @Get('by-slug/:slug')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get an archive by slug',
    operationId: 'getArchiveBySlug',
  })
  @ApiParam({ name: 'slug', type: String })
  @ApiHeader({
    name: 'accept-language',
    description: 'Language code',
    enum: SupportedLanguages,
  })
  @ApiOkResponse({ type: Archive })
  async findOneBySlug(
    @Param('slug') slug: string,
    @Headers('accept-language') lang: SupportedLanguages,
  ) {
    if (!isEnum(lang, SupportedLanguages)) {
      throw new NotFoundException('Language not supported');
    }

    const archive = await this.archivesService.findOneBySlug(slug, lang);
    if (!archive) throw new NotFoundException();
    return archive;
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
  @HttpCode(HttpStatus.NO_CONTENT)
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
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.archivesService.remove(id);
    return;
  }
}
