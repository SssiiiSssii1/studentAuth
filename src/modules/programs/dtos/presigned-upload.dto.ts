import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsString, IsUUID, MaxLength } from 'class-validator'

export enum PresignedUploadType {
  COURSE_CARD = 'course_card',
  COURSE_GIF = 'course_gif',
  SESSION_THUMBNAIL = 'session_thumbnail',
  SESSION_MATERIAL = 'session_material',
}

export class GeneratePresignedUrlDto {
  @ApiProperty({
    example: 'course_card',
    description: 'Type of file being uploaded',
    enum: PresignedUploadType,
  })
  @IsEnum(PresignedUploadType)
  file_type: PresignedUploadType

  @ApiProperty({
    example: 'course-card.jpg',
    description: 'Original filename',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  filename: string

  @ApiProperty({
    example: 'image/jpeg',
    description: 'MIME type of the file',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  content_type: string
}

export class ConfirmFileUploadDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Upload session ID returned from presigned URL generation',
  })
  @IsUUID()
  upload_session_id: string

  @ApiProperty({
    example: 'programs/course_card/abc123.jpg',
    description: 'File path where the file was uploaded',
  })
  @IsString()
  file_path: string
}

export class PresignedUrlResponse {
  @ApiProperty({
    example: 'https://storage.provider.com/presigned-upload-url',
    description: 'Presigned URL for file upload',
  })
  upload_url: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Upload session ID to use when confirming upload',
  })
  upload_session_id: string

  @ApiProperty({
    example: 'programs/course_card/abc123.jpg',
    description: 'File path where the file will be stored',
  })
  file_path: string

  @ApiProperty({
    example: 15,
    description: 'URL expiration time in minutes',
  })
  expires_in_minutes: number
}
