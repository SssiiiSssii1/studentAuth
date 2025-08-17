import { Injectable, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'
import { SocialUserDto } from '../dtos/social-user.dto'

@Injectable()
export class GoogleOAuthService {
    private readonly clientId: string
    private readonly clientSecret: string
    private readonly redirectUri: string

    constructor(private readonly configService: ConfigService) {
        this.clientId = this.configService.get<string>('GOOGLE_CLIENT_ID') || ''
        this.clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET') || ''
        this.redirectUri = this.configService.get<string>('GOOGLE_REDIRECT_URI') || ''
    }

    async getAccessToken(code: string, redirect_uri: string): Promise<string> {
        try {
            const params = new URLSearchParams()
            params.append('client_id', this.clientId)
            params.append('client_secret', this.clientSecret)
            params.append('code', code)
            params.append('grant_type', 'authorization_code')
            params.append('redirect_uri', redirect_uri)

            const response = await axios.post(
                'https://oauth2.googleapis.com/token',
                params.toString(),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                },
            )

            return response.data.access_token
        } catch (error: any) {
            console.error('Google Token Error:', error.response?.data || error.message)
            throw new BadRequestException('Failed to get Google access token')
        }
    }


    async getUserInfo(accessToken: string): Promise<SocialUserDto> {
        try {
            const response = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            })

            return {
                id: response.data.id,
                email: response.data.email,
                name: response.data.name,
                provider: 'google',
                picture: response.data.picture,
            }
        } catch (error) {
            throw new BadRequestException('Failed to get Google user info')
        }
    }

    async authenticate(code: string, redirect_uri: string): Promise<SocialUserDto> {
        const accessToken = await this.getAccessToken(code, redirect_uri)
        return await this.getUserInfo(accessToken)
    }
}
