import { EmailField, PasswordField, StringField } from '@common/smart-docs'
import { Length, Matches } from 'class-validator'

export class RequestPasswordResetOtpDto {
  @EmailField({
    description: 'Email address to send OTP to',
    example: 'admin@example.com',
  })
  email: string
}

export class VerifyOtpDto {
  @StringField({
    description: '6-digit OTP code',
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  @Matches(/^\d{6}$/, { message: 'OTP must contain only digits' })
  otp: string
}

export class ResetPasswordDto {
  @PasswordField({
    description: 'New password',
    example: 'newPassword123!',
    minLength: 8,
  })
  newPassword: string

  @PasswordField({
    description: 'Confirm new password',
    example: 'newPassword123!',
    minLength: 8,
  })
  confirmNewPassword: string
}
