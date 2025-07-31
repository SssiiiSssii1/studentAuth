import { ApiProperty } from '@nestjs/swagger'

export class AllEnumsResponseDto {
  @ApiProperty({
    type: [String],
    description: 'Available program difficulty levels',
    example: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
  })
  programLevels: string[]

  @ApiProperty({
    type: [String],
    description: 'Available program statuses',
    example: ['COMPLETE', 'INCOMPLETE']
  })
  programStatuses: string[]

  @ApiProperty({
    type: [String],
    description: 'Available scheduled program statuses',
    example: ['ACTIVE', 'INACTIVE', 'CANCELLED']
  })
  scheduledProgramStatuses: string[]

  @ApiProperty({
    type: [String],
    description: 'Available scheduled session statuses',
    example: ['SCHEDULED', 'COMPLETED', 'CANCELLED']
  })
  scheduledSessionStatuses: string[]

  @ApiProperty({
    type: [String],
    description: 'Available session material types',
    example: ['VIDEO', 'DOCUMENT', 'QUIZ']
  })
  sessionMaterialTypes: string[]

  @ApiProperty({
    type: [String],
    description: 'Available upload entity types',
    example: ['PROGRAM', 'SESSION', 'USER']
  })
  uploadEntityTypes: string[]

  @ApiProperty({
    type: [String],
    description: 'Available upload fields',
    example: ['THUMBNAIL', 'AVATAR', 'DOCUMENT']
  })
  uploadFields: string[]

  @ApiProperty({
    type: [String],
    description: 'Available file categories',
    example: ['IMAGE', 'VIDEO', 'DOCUMENT']
  })
  fileCategories: string[]

  @ApiProperty({
    type: [String],
    description: 'Available supported file types',
    example: ['JPEG', 'PNG', 'MP4', 'PDF']
  })
  supportedFileTypes: string[]

  @ApiProperty({
    type: [String],
    description: 'Available announcement visibility options',
    example: ['PUBLIC', 'PRIVATE', 'DRAFT']
  })
  announcementVisibility: string[]
}