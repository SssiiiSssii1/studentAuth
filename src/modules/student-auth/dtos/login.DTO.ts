import { EmailField, PasswordField } from '@common/smart-docs'

export class LoginDTO {
    @EmailField({
        example: 'admin@krakenz.com',
    })
    email: string

    @PasswordField({
        example: 'Abcd@1234',
        minLength: 8,
    })
    password: string
}
