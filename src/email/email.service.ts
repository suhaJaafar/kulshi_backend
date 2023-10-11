import { Inject, Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EMAIL_PROVIDER } from './email.provider';
import * as handlebars from 'handlebars';
import * as fs from 'fs';

@Injectable()
export class EmailService {
  private readonly transporter: nodemailer.Transporter;

  constructor(
    @Inject(EMAIL_PROVIDER)
    private readonly emailTransporter: nodemailer.Transporter,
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
      from: 'suhajaafar0@gmail.com',
      to: userEmail,
      subject: 'Shop Request Approved',
      html: emailContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Approval email sent successfully');
    } catch (error) {
      console.error('Error sending approval email:', error);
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
      from: 'suhajaafar0@gmail.com',
      to: userEmail,
      subject: 'Shop Request Rejected',
      html: emailContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Rejected email sent successfully');
    } catch (error) {
      console.error('Error sending Rejected email:', error);
    }
  }
}
