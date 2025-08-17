import { Injectable, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'
import { SocialUserDto } from '../dtos/social-user.dto'

@Injectable()
export class FacebookOAuthService {
    private readonly clientId: string
    private readonly clientSecret: string
    private readonly redirectUri: string

    constructor(private readonly configService: ConfigService) {
        this.clientId = this.configService.get<string>('FACEBOOK_CLIENT_ID') || ''
        this.clientSecret = this.configService.get<string>('FACEBOOK_CLIENT_SECRET') || ''
        this.redirectUri = this.configService.get<string>('FACEBOOK_REDIRECT_URI') || ''
    }

    async getAccessToken(code: string, redirect_uri: string): Promise<string> {
        try {
            const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
                params: {
                    client_id: this.clientId,
                    client_secret: this.clientSecret,
                    code,
                    redirect_uri,
                },
            })

            return response.data.access_token
        } catch (error) {
            throw new BadRequestException('Failed to get Facebook access token')
        }
    }

    async getUserInfo(accessToken: string): Promise<SocialUserDto> {
        try {
            const response = await axios.get('https://graph.facebook.com/me', {
                params: {
                    fields: 'id,name,email,picture',
                    access_token: accessToken,
                },
            })

            return {
                id: response.data.id,
                email: response.data.email,
                name: response.data.name,
                provider: 'facebook',
                picture: response.data.picture?.data?.url,
            }
        } catch (error) {
            throw new BadRequestException('Failed to get Facebook user info')
        }
    }

    async authenticate(code: string, redirect_uri: string): Promise<SocialUserDto> {
        const accessToken = await this.getAccessToken(code, redirect_uri)
        return await this.getUserInfo(accessToken)
    }
}
