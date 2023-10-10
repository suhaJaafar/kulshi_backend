import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      secure: true,
      auth: {
        user: 'suhajaafar97@gmail.com',
        pass: 'znsw znoy ubsa aalt',
      },
    });
  }

  async sendApprovalEmail(userEmail: string) {
    const mailOptions = {
      from: 'suhajaafar0@gmail.com',
      to: userEmail,
      subject: 'Shop Request Approved',
      text: 'Congratulations! Your shop request has been approved.',
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Approval email sent successfully');
    } catch (error) {
      console.error('Error sending approval email:', error);
    }
  }
}
