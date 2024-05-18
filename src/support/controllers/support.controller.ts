import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
} from "@nestjs/common";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  Auth,
} from "@app/decorators";
import { AuthType, SupportedLanguages, Tag } from "@app/enums";
import { SupportRequestDto } from "../dto/support-request.dto";
import { SupportService } from "@app/services/support.service";
import {
  ApiBody,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { ParseEnumGenericPipe } from "@app/pipes";

@ApiTags(Tag.Support)
@Controller("support")
@ApiInternalServerErrorGenericResponse()
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post("contact")
  @HttpCode(HttpStatus.OK)
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Send a support request",
    operationId: "sendSupportRequest",
  })
  @ApiHeader({
    name: "Content-Language",
    enum: SupportedLanguages,
    required: true,
  })
  @ApiBody({ type: SupportRequestDto })
  @ApiBadRequestGenericResponse()
  @ApiOkResponse()
  async sendEmail(
    @Body() dto: SupportRequestDto,
    @Headers("Content-Language")
    headerLang: SupportedLanguages,
  ) {
    const pipe = new ParseEnumGenericPipe(SupportedLanguages);
    const lang = await pipe.transform(headerLang, {
      data: "content-language",
      type: "custom",
    });

    await this.supportService.sendSupportEmail(dto, lang);
  }
}
