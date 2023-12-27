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
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { FaqService } from "@app/services/faq.service";
import { CreateFaqDto } from "@app/dto/create-faq.dto";
import { UpdateFaqDto } from "@app/dto/update-faq.dto";
import { AuthType, Tag, UserRole } from "@app/enums";
import { Faq } from "@app/entities/faq.entity";
import {
  FindFaqsQueryDto,
  FindManyFaqsDto,
} from "@app/dto/find-faqs-query.dto";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseIntGenericPipe } from "@app/pipes";

@Controller("faq")
@ApiTags(Tag.Faq)
@ApiInternalServerErrorGenericResponse()
export class FaqController {
  constructor(private readonly faqService: FaqService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Create faq", operationId: "createFaq" })
  @ApiBody({ type: CreateFaqDto })
  @ApiCreatedResponse({ type: Faq })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  create(@Body() { ...createFaqDto }: CreateFaqDto) {
    return this.faqService.create(createFaqDto);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get faqs", operationId: "getFaqs" })
  @ApiOkResponse({ type: FindManyFaqsDto })
  @ApiUnauthorizedGenericResponse()
  async findAll(
    @Query() params: FindFaqsQueryDto = {},
  ): Promise<FindManyResponse<Faq>> {
    return this.faqService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get a faq by ID", operationId: "getFaqById" })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: Faq })
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async findOneById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<Faq> {
    const faq = await this.faqService.findOneById(id);
    if (!faq) throw new NotFoundException();
    return faq;
  }

  @Patch("by-id/:id")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Update Faq by ID",
    operationId: "updateFaq",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateFaqDto })
  @ApiOkResponse({ type: Faq })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateFaqDto: UpdateFaqDto,
  ): Promise<Faq> {
    return this.faqService.updateById(id, updateFaqDto);
  }

  @Delete("by-id/:id")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove Faq by ID",
    operationId: "removeFaq",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async delete(@Param("id", ParseIntGenericPipe) id: number): Promise<void> {
    await this.faqService.deleteFaq(id);
    return;
  }
}
