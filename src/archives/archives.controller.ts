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
} from "@nestjs/common";
import { ArchivesService } from "./archives.service";
import { CreateArchiveDto } from "./dto/create-archive.dto";
import { UpdateArchiveDto } from "./dto/update-archive.dto";
import { Auth } from "../iam/decorators/auth.decorator";
import { AuthType } from "../iam/enums";
import { Roles } from "../iam/authorization/decorators/roles/roles.decorator";
import { UserRole } from "../users/enums";
import {
  ApiBearerAuth,
  ApiBody,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Archive } from "./entities/archive.entity";
import { SupportedLanguages } from "../common/enums";
import { isEnum } from "class-validator";
import {
  FindArchivesQueryDto,
  FindManyArchivesDto,
} from "./dto/find-archives-query.dto";
import { ApiNotFoundGenericResponse } from "../common/decorators/api-not-found-generic.decorator";
import { ApiUnauthorizedGenericResponse } from "../common/decorators/api-unauthorized-generic.decorator";
import { ApiBadRequestGenericResponse } from "../common/decorators/api-bad-request-generic-response.decorator";
import { ApiCreatedGenericResponse } from "../common/decorators/api-created-generic-response.decorator";
import { ApiAcceptLanguageHeader } from "../common/decorators/api-accept-language-header.decorator";

@Controller("archives")
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags("Archives")
export class ArchivesController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Create an archive",
    operationId: "createArchive",
  })
  @ApiBody({ type: CreateArchiveDto, description: "Create archive DTO" })
  @ApiCreatedGenericResponse({ type: Archive })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  create(@Body() createArchiveDto: CreateArchiveDto): Promise<Archive> {
    return this.archivesService.create(createArchiveDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Get all archives",
    operationId: "getArchives",
  })
  @ApiOkResponse({ type: FindManyArchivesDto, description: "Archives found" })
  @ApiBadRequestGenericResponse({ in: ["params"] })
  findAll(@Query() params: FindArchivesQueryDto): Promise<FindManyArchivesDto> {
    return this.archivesService.findAll(params);
  }

  @Get("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Get an archive by ID",
    operationId: "getArchiveById",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: Archive, description: "Archive found" })
  @ApiBadRequestGenericResponse({ in: ["params"] })
  @ApiNotFoundGenericResponse()
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<Archive> {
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
  @ApiOkResponse({ type: Archive, description: "Found Archive" })
  @ApiNotFoundGenericResponse()
  async findOneBySlug(
    @Param("slug") slug: string,
    @Headers("accept-language") lang: SupportedLanguages,
  ): Promise<Archive> {
    if (!isEnum(lang, SupportedLanguages)) {
      throw new NotFoundException("Language not supported");
    }

    const archive = await this.archivesService.findOneBySlug(slug, lang);
    if (!archive) throw new NotFoundException();
    return archive;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Update an archive by ID",
    operationId: "updateArchiveById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateArchiveDto })
  @ApiOkResponse({ type: Archive, description: "Updated Archive" })
  @ApiBadRequestGenericResponse({ in: ["body", "params"] })
  @ApiUnauthorizedGenericResponse()
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateArchiveDto: UpdateArchiveDto,
  ): Promise<Archive> {
    return this.archivesService.update(id, updateArchiveDto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Delete an archive by ID",
    operationId: "deleteArchiveById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentResponse()
  @ApiBadRequestGenericResponse({ in: ["params"] })
  @ApiUnauthorizedGenericResponse()
  async remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    await this.archivesService.remove(id);
    return;
  }
}
