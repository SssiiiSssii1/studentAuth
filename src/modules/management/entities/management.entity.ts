import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany } from 'typeorm';
import { AbstractEntity } from '@src/common/abstract/abstract-entity';
import { Role } from '@src/common/enums/role.enum';
import { RefreshTokenEntity } from '@src/modules/refresh-token/entities/refreshToken.enitiy';
import { Optional } from '@nestjs/common';

@Entity('management')
export class ManagementEntity extends AbstractEntity {
    @ApiProperty({
        example: 'John Smith',
        description: 'Full name of the person',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: false })
    name: string;

    @ApiProperty({
        example: 'john.smith@example.com',
        description: 'Email address',
        maxLength: 255,
    })
    @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
    email: string;

    @Column()
    password: string;

    @ApiProperty({
        example: 'Expert in 3D animation with 10+ years of experience in the industry.',
        description: 'Biography and background',
        required: false,
    })
    @Column({ type: 'text', nullable: true })
    @Optional()
    bio?: string | null;

    @ApiProperty({
        example: 'https://www.instagram.com/john_doe',
        description: 'Instagram profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    instagram_url?: string | null;

    @ApiProperty({
        example: 'https://www.facebook.com/john-doe-1234567890',
        description: 'Facebook profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    facebook_url?: string | null;

    @ApiProperty({
        example: 'https://www.twitter.com/john_doe',
        description: 'Twitter profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    twitter_url?: string | null;

    @ApiProperty({
        example: 'https://www.dribbble.com/john_doe',
        description: 'Dribbble profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    dribbble_url?: string | null;

    @ApiProperty({
        example: 'https://www.behance.net/john_doe',
        description: 'Behance profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    behance_url?: string | null;

    @ApiProperty({
        example: 'https://www.artstation.com/john_doe',
        description: 'ArtStation profile URL',
        required: false,
    })
    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    artstation_url?: string | null;

    @Column({ type: 'boolean', default: false })
    isActive: boolean;

    @Column('text', { nullable: true })
    reset_pass_token: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    reset_pass_expires: Date | null;

    @Column('text', { nullable: true })
    accept_invite_token: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    accept_invite_expires: Date | null;

    @ApiProperty({
        enum: Role,
        example: Role.ADMIN,
        description: 'Role of the user (admin or instructor)',
    })
    @Column({ type: 'enum', enum: Role })
    role: Role;

    @OneToMany(() => RefreshTokenEntity, (token) => token.manager)
    refreshTokens: RefreshTokenEntity[];
}
