import {
  Controller,
  Get,
  NotFoundException,
  Query,
  Render,
} from "@nestjs/common";
import { marked } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import { mangle } from "marked-mangle";
import { ApiExcludeController } from "@nestjs/swagger";
import { Auth } from "@app/decorators";
import { AuthType, SupportedLanguages } from "@app/enums";
import { ArchivesService } from "@app/services/archives.service";

marked.use(gfmHeadingId());
marked.use(mangle());

@Controller("")
@ApiExcludeController()
@Auth(AuthType.None)
export class AppController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Get("terms-of-service")
  @Render("template")
  async getStaticTermsOfServiceHTML(
    @Query("lang") lang: SupportedLanguages = SupportedLanguages.Arabic,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      "terms-of-service",
      lang,
    );
    if (!archive) throw new NotFoundException();
    return {
      title: archive.name,
      content: marked(archive.content),
      lang,
    };
  }

  @Get("privacy-policy")
  @Render("template")
  async getStaticPrivacyPolicyHTML(
    @Query("lang") lang: SupportedLanguages = SupportedLanguages.Arabic,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      "privacy-policy",
      lang,
    );
    if (!archive) throw new NotFoundException();
    return {
      title: archive.name,
      content: marked(archive.content),
      lang,
    };
  }

  @Get("test")
  @Render("test")
  async test() {}
}
