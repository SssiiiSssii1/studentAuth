import { Injectable } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { CustomConfigService } from '../config/config.service';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor(private readonly configService: CustomConfigService) {
    const transportOptions: SMTPTransport.Options = {
      host: configService.getSmtpHost(),
      port: configService.getSmtpPort(),
      secure: false,
      auth: {
        user: configService.getSmtpUser(),
        pass: configService.getSmtpPass(),
      },
    };

    this.transporter = createTransport(transportOptions);
  }

  async sendMail(to: string, subject: string, html: string): Promise<any> {
    const fromAddress = this.configService.getMailFrom();
    return await this.transporter.sendMail({
      from: `"Krakenz LMS" <${fromAddress}>`,
      to,
      subject,
      html,
    });
  }

  async sendPasswordResetOtp(to: string, name: string, otp: string, resetUrl: string): Promise<any> {
    return this.sendMail(
      to,
      'Reset Your Password - Krakenz LMS',
      `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Password Reset Request</h1>
        </div>
        
        <div style="padding: 40px 30px;">
          <p style="color: #333333; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Hi ${name},</p>
          
          <p style="color: #555555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
            You have requested to reset your password for your Krakenz LMS account. Click the button below to reset your password securely.
          </p>
          
          <div style="text-align: center; margin: 40px 0;">
            <a href="${resetUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: #ffffff; 
                      text-decoration: none; 
                      padding: 16px 32px; 
                      border-radius: 8px; 
                      font-size: 16px; 
                      font-weight: 600; 
                      display: inline-block; 
                      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
                      transition: all 0.3s ease;">
              🔐 Reset My Password
            </a>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 30px 0; border-left: 4px solid #ffc107;">
            <p style="color: #856404; margin: 0; font-size: 14px; font-weight: 500;">
              ⚠️ <strong>Important:</strong> This link is valid for 10 minutes only and can only be used once.
            </p>
          </div>
          
          <p style="color: #666666; font-size: 14px; line-height: 1.6; margin-bottom: 10px;">
            If the button doesn't work, you can copy and paste this link into your browser:
          </p>
          <p style="color: #007bff; font-size: 14px; word-break: break-all; background-color: #f8f9fa; padding: 10px; border-radius: 4px;">
            ${resetUrl}
          </p>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eeeeee;">
            <p style="color: #888888; font-size: 14px; line-height: 1.6; margin-bottom: 10px;">
              If you did not request this password reset, please ignore this email. Your account remains secure.
            </p>
            <p style="color: #888888; font-size: 14px; line-height: 1.6; margin: 0;">
              For security reasons, do not share this link with anyone.
            </p>
          </div>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-radius: 0 0 10px 10px; border-top: 1px solid #eeeeee;">
          <p style="color: #888888; font-size: 12px; margin: 0;">
            © 2025 Krakenz LMS. This email was sent to ${to}
          </p>
        </div>
      </div>
      `,
    );
  }

  async sendInstructorInvitation(to: string, invitationUrl: string): Promise<any> {
    this.sendMail(
      to,
      'Invitation to Join as Instructor',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #333; text-align: center;">Welcome to Our Platform!</h1>
          <p style="color: #666; font-size: 16px;">You have been invited to join as an instructor.</p>
          <p style="color: #666; font-size: 16px;">Please click the button below to set up your account:</p>
          <div style="text-align: center; margin: 30px 0;">
              <a href="${invitationUrl}"
                 style="background-color: #4CAF50; color: white; padding: 14px 28px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                  Accept Invitation
              </a>
          </div>
          <p style="color: #999; font-size: 14px; text-align: center;">This invitation link will expire in 24 hours.</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px; text-align: center;">
              If you did not expect this invitation, please ignore this email.
          </p>
      </div>
      `
  );
  }
}
