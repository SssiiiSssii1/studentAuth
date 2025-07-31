import { EmailField, PasswordField } from '@common/smart-docs'

export class LoginDTO {
    @EmailField({
        example: 'sisi@mail.com',
    })
    email: string

    @PasswordField({
        example: '12345678',
        minLength: 8,
    })
    password: string
}
