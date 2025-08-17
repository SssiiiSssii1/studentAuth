import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { GradesEntity } from '@src/modules/grades/entities/grades.entity'
import { AssignmentSubmissionEntity } from '@src/modules/assignment-submissions/entities/assignment-submission.entity'
import { RefreshTokenEntity } from '@src/modules/refresh-token/entities/refreshToken.entity'
import { Column, Entity, OneToMany } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('students')
export class StudentEntity extends AbstractEntity {
    @ApiProperty({
        example: 'Ahmed Mohamed',
        description: 'Full name of the student',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: false })
    name: string

    @ApiProperty({
        example: 'ahmed.mohamed@example.com',
        description: 'Email address of the student',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
    email: string

    @ApiProperty({
        example: 'hashedPassword123',
        description: 'Hashed password of the student',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: false })
    password: string

    @ApiPropertyOptional({
        example: true,
        description: 'Whether the email is verified',
        default: false,
    })
    @Column({ type: 'boolean', default: false })
    email_verified: boolean

    @ApiPropertyOptional({
        example: 'reset-token-123456',
        description: 'Token for password reset',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    reset_password_token?: string

    @ApiPropertyOptional({
        example: '2024-12-31T23:59:59Z',
        description: 'Expiration date for password reset token',
    })
    @Column({ type: 'timestamptz', nullable: true })
    reset_password_expires?: Date

    @ApiPropertyOptional({
        example: 'email-verification-token-123456',
        description: 'Token for email verification',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    email_verification_token?: string

    @ApiPropertyOptional({
        example: '2024-12-31T23:59:59Z',
        description: 'Expiration date for email verification token',
    })
    @Column({ type: 'timestamptz', nullable: true })
    email_verification_expires?: Date

    @ApiPropertyOptional({
        example: 'google',
        description: 'Social provider used for authentication (google, facebook, etc.)',
        maxLength: 50,
    })
    @Column({ type: 'varchar', length: 50, nullable: true })
    social_provider?: string

    @ApiPropertyOptional({
        example: '1234567890',
        description: 'Social provider user ID',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    social_id?: string

    @ApiPropertyOptional({
        description: 'Grades received by this student',
        type: () => [GradesEntity],
    })
    @OneToMany(() => GradesEntity, grade => grade.student)
    grades: GradesEntity[]

    @ApiPropertyOptional({
        description: 'Assignment submissions by this student',
        type: () => [AssignmentSubmissionEntity],
    })
    @OneToMany(() => AssignmentSubmissionEntity, submission => submission.student)
    submissions: AssignmentSubmissionEntity[]

    @OneToMany(() => RefreshTokenEntity, refreshToken => refreshToken.student)
    refreshTokens: RefreshTokenEntity[]
}
