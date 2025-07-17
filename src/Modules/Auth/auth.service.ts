import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { LoginDTO } from "./DTO/login.DTO";
import { IAdminRepo } from "../Admin/Domian/Interfaces/adminRepo.interface";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from 'bcrypt'
import { RefreshTokenService } from "../RefreshToken/refreshToken.service";
import { ChangePassword } from "./DTO/changePassword.DTO";
import { MailerService } from '@nestjs-modules/mailer';
import * as crypto from 'crypto'
import { ChangeEmailDTO } from "./DTO/changeEmail.DTO";
import { ForgetPasswordDTO } from "./DTO/forgetPasswordDTO.DTO";

@Injectable()
export class AuthService {
    constructor(@Inject('IAdminRepo') private adminRepo: IAdminRepo, private jwt: JwtService,
        private refreshTokenS: RefreshTokenService, private readonly mailerService: MailerService) { }

    async login(data: LoginDTO): Promise<{ accessToken: string; refreshToken: string }> {

        const target = await this.adminRepo.findByEmail(data.email);
        const isMatch = await bcrypt.compare(data.password, target?.password ?? '');

        if (!target || !isMatch) {
            throw new UnauthorizedException('Invalid creds');
        }

        const payload = {
            sub: target.id,
            email: target.email,
            role: target.role
        }
        const token = this.jwt.sign(payload);
        const refresh = await this.refreshTokenS.createRefreshToken(target);
        return { accessToken: token, refreshToken: refresh.token }
    }
    async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
        const tokens = await this.refreshTokenS.refreshAccessToken(refreshToken);

        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
        };
    }


    async logout(refreshToken: string): Promise<any> {
        await this.refreshTokenS.revokeToken(refreshToken);
        return { message: 'Logged out successfully' };
    }

    async changePassword(email: string, data: ChangePassword) {
        const admin = await this.adminRepo.findByEmail(email);
        if (!admin) throw new UnauthorizedException({ message: 'Admin not found' });

        const isMatch = await bcrypt.compare(data.oldPass, admin.password);
        if (!isMatch) throw new UnauthorizedException({ message: 'Wrong old password' });
        if (data.confirmNewPass !== data.newPass) throw new BadRequestException({ message: "New password and confirmation do not match" })

        const hashed = await bcrypt.hash(data.newPass, 10);
        admin.password = hashed;

        return await this.adminRepo.update(admin);
    }

    async changeEmail(currentEmail: string, data: ChangeEmailDTO): Promise<{ message: string }> {
        const isExist = await this.adminRepo.findByEmail(data.newEmail);
        if (isExist) throw new ConflictException('Email already exists');

        const admin = await this.adminRepo.findByEmail(currentEmail);
        if (!admin) throw new NotFoundException('Admin not found');

        if (data.confirmNewEmail !== data.newEmail) throw new BadRequestException({ message: "New Email and confirmation do not match" })

        admin.email = data.newEmail;
        await this.adminRepo.update(admin);

        return { message: 'Email updated successfully' };
    }

    async requestPasswordReset(email: string): Promise<{ message: string }> {
        const admin = await this.adminRepo.findByEmail(email);
        if (!admin) throw new NotFoundException('Admin not found');

        const token = crypto.randomBytes(32).toString('hex');
        const expires = new Date(Date.now() + 1000 * 60 * 15); // 15 دقيقة

        admin.reset_pass_token = token;
        admin.reset_pass_expires = expires;
        await this.adminRepo.update(admin);

        await this.mailerService.sendMail({
            to: admin.email,
            subject: 'Password Reset',
            text: `Click here to reset your password: http://localhost:3000/auth/reset-password?token=${token}`, // لازم يكون عندك تمبليت
            context: {
                token,
                email: admin.email,
            },
        });

        return { message: 'Reset link sent to email' }
    }

    async resetPassword(token: string, body: ForgetPasswordDTO): Promise<{ message: string }> {
        const admin = await this.adminRepo.findByResetToken(token);

        if (!admin || !admin.reset_pass_expires || admin.reset_pass_expires < new Date()) {
            throw new UnauthorizedException({ message: 'Token is invalid or expired' });
        }

        if (body.confirmNewPassword !== body.newPassword) throw new BadRequestException({ message: "New password and confirmation do not match" })

        const hashed = await bcrypt.hash(body.newPassword, 10);
        admin.password = hashed;
        admin.reset_pass_token = null;
        admin.reset_pass_expires = null;

        await this.adminRepo.update(admin);

        return { message: 'Password has been reset successfully' };
    }

    async validatePassword(email: string, guess: string): Promise<{ message: string }> {
        const admin = await this.adminRepo.findByEmail(email);
        if (!admin) throw new UnauthorizedException({ message: 'User not found' });

        const isMatch = await bcrypt.compare(guess, admin.password);
        if (!isMatch) throw new UnauthorizedException({ message: 'Invalid password' });

        return { message: 'Password is correct' };
    }


}