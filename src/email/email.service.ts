import { Inject, Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EMAIL_PROVIDER } from './email.provider';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);
  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailTransporter: nodemailer.Transporter,
    private readonly configService: ConfigService,
  ) {
    this.transporter = emailTransporter;
  }

  async sendApprovalEmail(userEmail: string, userName: string) {
    const template = fs.readFileSync(
      'src/email/templates/approved.hbs',
      'utf8',
    );

    const compiledTemplate = handlebars.compile(template);
    const emailContent = compiledTemplate({
      name: userName,
    });

    const mailOptions = {
      from: this.configService.get<string>('MAIL_USER'),
      to: userEmail,
      subject: 'تم قبول طلبك لأضافة محل محل ',
      html: emailContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.error('Approval email sent successfully');
    } catch (error) {
      this.logger.error('Error sending approval email:', error);
    }
  }

  async sendRejectEmail(userEmail: string, userName: string) {
    const template = fs.readFileSync(
      'src/email/templates/rejected.hbs',
      'utf8',
    );

    const compiledTemplate = handlebars.compile(template);
    const emailContent = compiledTemplate({
      name: userName,
    });

    const mailOptions = {
      from: this.configService.get<string>('MAIL_USER'),
      to: userEmail,
      subject: 'تم رفض طلبك لأضافة محل محل ',
      html: emailContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.error('Rejected email sent successfully');
    } catch (error) {
      this.logger.error('Error sending Rejected email:', error);
    }
  }
}
