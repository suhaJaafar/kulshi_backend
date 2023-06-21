import { Controller, Get, Query, Render } from '@nestjs/common';
import { Auth } from './iam/decorators/auth.decorator';
import { AuthType } from './iam/enums';
import { ArchivesService } from './archives/archives.service';
import { marked } from 'marked';
import { gfmHeadingId } from 'marked-gfm-heading-id';
import { mangle } from 'marked-mangle';
import { SupportedLanguages } from './common/enum';
import { ApiOperation, ApiProduces, ApiQuery, ApiTags } from '@nestjs/swagger';

marked.use(gfmHeadingId());
marked.use(mangle());

@Controller('')
@Auth(AuthType.None)
export class AppController {
  constructor(private readonly archivesService: ArchivesService) {}

  @Get('terms-of-service')
  @Render('template')
  @ApiTags('Static pages')
  @ApiQuery({
    enum: SupportedLanguages,
    enumName: 'SupportedLanguages',
    name: 'lang',
  })
  @ApiOperation({
    summary: 'Access terms of service static page',
    operationId: 'getStaticTermsOfServiceHTML',
  })
  @ApiProduces('text/html')
  async getStaticTermsOfServiceHTML(
    @Query('lang') lang: SupportedLanguages = SupportedLanguages.AR,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      'terms-of-service',
      lang,
    );
    return {
      title: 'Kulshi App - Terms of service',
      content: marked(archive.content),
      lang,
    };
  }

  @Get('privacy-policy')
  @Render('template')
  @ApiTags('Static pages')
  @ApiQuery({
    enum: SupportedLanguages,
    enumName: 'SupportedLanguages',
    name: 'lang',
  })
  @ApiOperation({
    summary: 'Access privacy policy static page',
    operationId: 'getStaticPrivacyPolicyHTML',
  })
  @ApiProduces('text/html')
  async getStaticPrivacyPolicyHTML(
    @Query('lang') lang: SupportedLanguages = SupportedLanguages.AR,
  ) {
    const archive = await this.archivesService.findOneBySlug(
      'privacy-policy',
      lang,
    );
    return {
      title: 'Kulshi App - Privacy policy',
      content: marked(archive.content),
      lang,
    };
  }
}
