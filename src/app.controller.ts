import {
  Controller,
  Get,
  NotFoundException,
  Query,
  Render,
} from '@nestjs/common';
import { Auth } from './iam/decorators/auth.decorator';
import { AuthType } from './iam/enums';
import { ArchivesService } from './archives/archives.service';
import { marked } from 'marked';
import { gfmHeadingId } from 'marked-gfm-heading-id';
import { mangle } from 'marked-mangle';
import { SupportedLanguages } from './common/enums';
import { ApiExcludeController } from '@nestjs/swagger';

marked.use(gfmHeadingId());
marked.use(mangle());

@Controller('')
@ApiExcludeController()
@Auth(AuthType.None)
export class AppController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Get('terms-of-service')
  @Render('template')
  async getStaticTermsOfServiceHTML(
    @Query('lang') lang: SupportedLanguages = SupportedLanguages.AR,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      'terms-of-service',
      lang,
    );
    if (!archive) throw new NotFoundException();
    return {
      title: 'Kulshi App - Terms of service',
      content: marked(archive.content),
      lang,
    };
  }

  @Get('privacy-policy')
  @Render('template')
  async getStaticPrivacyPolicyHTML(
    @Query('lang') lang: SupportedLanguages = SupportedLanguages.AR,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      'privacy-policy',
      lang,
    );
    if (!archive) throw new NotFoundException();
    return {
      title: 'Kulshi App - Privacy policy',
      content: marked(archive.content),
      lang,
    };
  }
}
