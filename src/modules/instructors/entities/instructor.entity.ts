import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany } from 'typeorm';
import { AbstractEntity } from '@src/common/abstract/abstract-entity';
import { Role } from '@src/common/enums/role.enum';
import { RefreshTokenEntity } from '@src/modules/refresh-token/entities/refreshToken.enitiy';
import { Optional } from '@nestjs/common';

@Entity('instructors')
export class InstructorEntity extends AbstractEntity {
  @ApiProperty({
    example: 'John Smith',
    description: 'Full name of the instructor',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  email: string;

  @ApiProperty({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  bio: string;

  @ApiProperty({
    example: 'https://www.instagram.com/john_doe',
    description: 'Instagram profile URL of the instructor',
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  @Optional()
  instagram_url: string;

  @ApiProperty({
    example: 'https://www.facebook.com/john-doe-1234567890',
    description: 'Facebook profile URL of the instructor',
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  @Optional()
  facebook_url: string;

  @ApiProperty({
    example: 'https://www.twitter.com/john_doe',
    description: 'Twitter profile URL of the instructor',
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  @Optional()
  twitter_url: string;

  @ApiProperty({
    example: 'https://www.dribbble.com/john_doe',
    description: 'Dribbble profile URL of the instructor',
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  @Optional()
  dribbble_url: string;

  @ApiProperty({
    example: 'https://www.behance.net/john_doe',
    description: 'Behance profile URL of the instructor',
    required: false,
  })
  @ApiProperty({
    example: 'https://www.artstation.com/john_doe',
    description: 'ArtStation profile URL of the instructor',
    required: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  @Optional()
  artstation_url: string;

  @Column({ type: 'boolean', default: false })
  isActive: boolean;

  @Column('text', { nullable: true })
  reset_pass_token: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  reset_pass_expires: Date | null;

  @Column({ type: 'enum', enum: Role })
  role: Role;

  @Column()
  password: string;

  // @OneToMany(() => RefreshTokenEntity, (token) => token.instructor)
  // refreshTokens: RefreshTokenEntity[];
}
