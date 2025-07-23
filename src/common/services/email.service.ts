import { Injectable } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { CustomConfigService } from '../config/config.service';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor(private readonly configService: CustomConfigService) {
    const transportOptions: SMTPTransport.Options = {
      host: configService.getMailHost(),
      port: configService.getMailPort(),
      secure: true,
      auth: {
        user: configService.getMailUser(),
        pass: configService.getMailPass(),
      },
    };

    this.transporter = createTransport(transportOptions);
  }

  async sendMail(to: string, subject: string, html: string): Promise<any> {
    return await this.transporter.sendMail({
      from: this.configService.getMailFrom(),
      to,
      subject,
      html,
    });
  }

  async sendPasswordResetOtp(to: string, name: string, otp: string): Promise<any> {
    return this.sendMail(
      to,
      'Password Reset OTP',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hi ${name},</p>
        <p>You have requested to reset your password. Please use the following One-Time Password (OTP) to reset your password:</p>
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <h1 style="color: #007bff; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
        </div>
        <p><strong>This OTP is valid for 10 minutes only.</strong></p>
        <p>If you did not request this password reset, please ignore this email.</p>
        <p>For security reasons, do not share this OTP with anyone.</p>
      </div>
      `,
    );
  }
}
