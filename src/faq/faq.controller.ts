import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  NotFoundException,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { FaqService } from './faq.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { AuthType } from 'src/iam/enums';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Faq } from './entities/faq.entity';
import { FindFaqsQueryDto, FindManyFaqsDto } from './dto/find-faqs-query.dto';

@Controller('faq')
@ApiTags('Faq')
export class FaqController {
  constructor(private readonly faqService: FaqService) {}

  @Post()
  @ApiCookieAuth()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create faq', operationId: 'createFaq' })
  @ApiBody({ type: CreateFaqDto })
  @ApiCreatedResponse({ type: Faq })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  create(@Body() { ...createFaqDto }: CreateFaqDto) {
    return this.faqService.create(createFaqDto);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get faqs', operationId: 'getFaqs' })
  @ApiOkResponse({ type: FindManyFaqsDto })
  @ApiUnauthorizedResponse()
  async findAll(
    @Query() params?: FindFaqsQueryDto,
  ): Promise<FindManyResponse<Faq>> {
    return this.faqService.findAll(params);
  }

  @Get('by-id/:id')
  @ApiOperation({ summary: 'Get a faq by ID', operationId: 'getFaqById' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Faq })
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async findOneById(@Param('id', ParseIntPipe) id: number): Promise<Faq> {
    const faq = await this.faqService.findOneById(id);
    if (!faq) throw new NotFoundException();
    return faq;
  }

  @Patch('by-id/:id')
  @Auth(AuthType.None)
  @ApiCookieAuth()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Faq by ID',
    operationId: 'updateFaq',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateFaqDto })
  @ApiOkResponse({ type: Faq })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFaqDto: UpdateFaqDto,
  ): Promise<Faq> {
    return this.faqService.updateById(id, updateFaqDto);
  }

  @Delete('by-id/:id')
  @ApiCookieAuth()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove Faq by ID',
    operationId: 'removeFaq',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.faqService.deleteFaq(id);
    return;
  }
}
