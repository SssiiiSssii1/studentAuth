import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsUUID, MaxLength } from 'class-validator'

export class InitiateVideoStreamingDto {
  @ApiProperty({
    example: 'preview-video.mp4',
    description: 'Original video filename',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  filename: string

  @ApiProperty({
    example: 'video/mp4',
    description: 'Video MIME type',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  content_type: string
}

export class ConfirmVideoStreamingDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Streaming session ID',
  })
  @IsUUID()
  streaming_session_id: string

  @ApiProperty({
    example: 'https://streaming.provider.com/video/abc123',
    description: 'Final streaming URL provided by the streaming service',
  })
  @IsString()
  streaming_url: string
}

export class StreamingInitiationResponse {
  @ApiProperty({
    example: 'https://streaming.provider.com/upload-endpoint',
    description: 'Upload endpoint for the streaming provider',
  })
  upload_endpoint: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Streaming session ID to use when confirming',
  })
  streaming_session_id: string

  @ApiProperty({
    example: { authorization: 'Bearer token123' },
    description: 'Additional headers required for upload',
  })
  upload_headers: Record<string, string>
}
