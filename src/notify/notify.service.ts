import { Inject, Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EMAIL_PROVIDER } from './email.provider';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';
import { TWILIO_NOTIFT_PROVIDER } from 'src/iam/providers/twilio/twilio.provider';

@Injectable()
export class NotifyService {
  private readonly transporter: nodemailer.Transporter;
  private readonly logger = new Logger(NotifyService.name);
  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailTransporter: nodemailer.Transporter,
    private readonly configService: ConfigService,
    @Inject(TWILIO_NOTIFT_PROVIDER)
    private readonly twilioClient: Twilio,
  ) {
    this.transporter = emailTransporter;
  }

  async sendApprovalEmail(userEmail: string, shopName: string) {
    const template = fs.readFileSync(
      'src/notify/templates/approved.hbs',
      'utf8',
    );

    const compiledTemplate = handlebars.compile(template);
    const emailContent = compiledTemplate({
      name: shopName,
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

  async sendRejectEmail(userEmail: string, shopName: string) {
    const template = fs.readFileSync(
      'src/notify/templates/rejected.hbs',
      'utf8',
    );

    const compiledTemplate = handlebars.compile(template);
    const emailContent = compiledTemplate({
      name: shopName,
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
