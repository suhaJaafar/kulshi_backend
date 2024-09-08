import { ConfigService } from "@nestjs/config";
import { MailerOptions } from "@nestjs-modules/mailer";
import { HandlebarsAdapter } from "@nestjs-modules/mailer/dist/adapters/handlebars.adapter";

/**
 * In Production the app might be running from `/app` directory while the templates are in `/dist/templates`
 * Therefore, the path needs to be calculated differently in production.
 */
function getTemplatePath() {
  return process.env.NODE_ENV === "production"
    ? `${process.cwd()}/dist/templates/`
    : `${process.cwd()}/templates/`;
}

export function mailConfigFactory(config: ConfigService): MailerOptions {
  return {
    transport: {
      host: "smtp-mail.outlook.com",
      port: 587,
      secure: false,
      auth: {
        user: config.getOrThrow("MAIL_USER"),
        pass: config.getOrThrow("MAIL_PASSWORD"),
      },
    },
    defaults: {
      from: '"Kulshi App" <info@kulshiapp.com>',
    },
    template: {
      dir: getTemplatePath(),
      adapter: new HandlebarsAdapter(),
      options: {
        strict: true,
      },
    },
  };
}
