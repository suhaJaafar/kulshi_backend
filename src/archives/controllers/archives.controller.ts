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
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { ArchivesService } from "@app/services/archives.service";
import { CreateArchiveDto } from "@app/dto/create-archive.dto";
import { UpdateArchiveDto } from "@app/dto/update-archive.dto";
import { AuthType, SupportedLanguages, Tag, UserRole } from "@app/enums";
import {
  FindArchivesQueryDto,
  FindManyArchivesDto,
} from "@app/dto/find-archives-query.dto";
import {
  ApiAcceptLanguageHeader,
  ApiBadRequestGenericResponse,
  ApiCreatedGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseEnumGenericPipe, ParseIntGenericPipe } from "@app/pipes";
import { GetArchiveDto } from "@app/dto/get-archive.dto";

@Controller("archives")
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags(Tag.Archives)
@ApiInternalServerErrorGenericResponse()
export class ArchivesController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Create an archive",
    operationId: "createArchive",
  })
  @ApiBody({ type: CreateArchiveDto, description: "Create archive DTO" })
  @ApiCreatedGenericResponse({ type: GetArchiveDto })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  create(@Body() createArchiveDto: CreateArchiveDto): Promise<GetArchiveDto> {
    return this.archivesService.create(createArchiveDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Get all archives",
    operationId: "getArchives",
  })
  @ApiOkResponse({ type: FindManyArchivesDto, description: "Archives found" })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  findAll(@Query() params: FindArchivesQueryDto): Promise<FindManyArchivesDto> {
    return this.archivesService.findAll(params);
  }

  @Get("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Get an archive by ID",
    operationId: "getArchiveById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: GetArchiveDto, description: "Archive found" })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async findOne(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<GetArchiveDto> {
    const archive = await this.archivesService.findOneById(+id);
    if (!archive) throw new NotFoundException();
    return archive;
  }

  @Get("by-slug/:slug")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get an archive by slug",
    operationId: "getArchiveBySlug",
  })
  @ApiParam({ name: "slug", type: String, example: "privacy-policy" })
  @ApiAcceptLanguageHeader()
  @ApiOkResponse({ type: GetArchiveDto, description: "Found Archive" })
  @ApiBadRequestGenericResponse({ description: "Language not supported" })
  @ApiNotFoundGenericResponse()
  async findOneBySlug(
    @Param("slug") slug: string,
    @Headers("accept-language")
    headerLang: SupportedLanguages = SupportedLanguages.Arabic,
  ): Promise<GetArchiveDto> {
    const pipe = new ParseEnumGenericPipe(SupportedLanguages);
    const lang = await pipe.transform(headerLang, {
      data: "accept-language",
      type: "custom",
    });

    const archive = await this.archivesService.findOneBySlug(slug, lang);
    if (!archive) throw new NotFoundException();
    return archive;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Update an archive by ID",
    operationId: "updateArchiveById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateArchiveDto })
  @ApiOkResponse({ type: GetArchiveDto, description: "Updated Archive" })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateArchiveDto: UpdateArchiveDto,
  ): Promise<GetArchiveDto> {
    return this.archivesService.update(id, updateArchiveDto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Delete an archive by ID",
    operationId: "deleteArchiveById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async remove(@Param("id", ParseIntGenericPipe) id: number): Promise<void> {
    await this.archivesService.remove(id);
    return;
  }
}
