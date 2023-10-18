import { Inject, Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EMAIL_PROVIDER } from './email.provider';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';

@Injectable()
export class NotifyService {
  private readonly transporter: nodemailer.Transporter;
  private readonly twilioClient: Twilio;
  private readonly logger = new Logger(NotifyService.name);
  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailTransporter: nodemailer.Transporter,
    private readonly configService: ConfigService,
  ) {
    this.transporter = emailTransporter;
    this.twilioClient = new Twilio(
      configService.get('TWILIO_ACCOUNT_SID'),
      configService.get('TWILIO_AUTH_TOKEN'),
    );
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
      subject: 'تم قبول طلبك لأضافة محل  ',
      html: emailContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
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
    } catch (error) {
      this.logger.error('Error sending Rejected email:', error);
    }
  }

  async sendSMS(phoneNumber: string, message: string, countryCode: string) {
    if (!countryCode.startsWith('+')) {
      countryCode = `+${countryCode}`;
    }

    const formattedPhoneNumber = phoneNumber.startsWith(countryCode)
      ? phoneNumber
      : `${countryCode}${phoneNumber}`;

    try {
      await this.twilioClient.messages.create({
        body: message,
        from: '+16789741329',
        to: formattedPhoneNumber,
      });
    } catch (error) {
      this.logger.error('Error sending SMS:', error);
      this.logger.log(`Sending SMS to: ${formattedPhoneNumber}`);

      throw new Error('Failed to send SMS');
    }
  }
}
