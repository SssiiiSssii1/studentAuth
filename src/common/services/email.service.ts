import { Injectable } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { CustomConfigService } from '../config/config.service';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor(private readonly configService: CustomConfigService) {
    this.transporter = createTransport({
      host: this.configService.get('MAIL_HOST', 'smtp.gmail.com'),
      port: this.configService.get('MAIL_PORT', 465),
      secure: true,
      auth: {
        user: this.configService.get('MAIL_USER', ''),
        pass: this.configService.get('MAIL_PASS', ''),
      },
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<any> {
    return new Promise((resolve, reject) => {
      return this.transporter.sendMail(
        {
          from: this.configService.get('MAIL_FROM', 'noreply@example.com'),
          to,
          subject,
          html,
        },
        (error: unknown, info: unknown) => {
          if (error) reject(error);
          else resolve(info);
        },
      );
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

  async sendPasswordResetEmail(to: string, token: string): Promise<any> {
    const resetUrl = `${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/auth/reset-password?token=${token}`;
    return this.sendMail(
      to,
      'Password Reset Request',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>You have requested to reset your password. Please click the link below to reset your password:</p>
        <p><a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
        <p>If the button doesn't work, copy and paste this link in your browser:</p>
        <p>${resetUrl}</p>
        <p>This link will expire in 15 minutes.</p>
        <p>If you did not request this password reset, please ignore this email.</p>
      </div>
      `,
    );
  }

  async sendEmailVerification(email: string, name: string, token: string): Promise<any> {
    const verificationUrl = `${this.configService.get('FRONTEND_URL', 'http://localhost:3000')}/auth/verify-email?token=${token}`;
    return this.sendMail(
      email,
      'Verify Your Email',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hi ${name},</h2>
        <p>Thank you for registering! Please verify your email address by clicking the link below:</p>
        <p><a href="${verificationUrl}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a></p>
        <p>If the button doesn't work, copy and paste this link in your browser:</p>
        <p>${verificationUrl}</p>
        <p>If you did not create an account, please ignore this email.</p>
        <p>Thanks!</p>
      </div>
      `,
    );
  }
} 