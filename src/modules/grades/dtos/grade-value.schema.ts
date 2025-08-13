import { ApiProperty } from '@nestjs/swagger'

export class GradeValueSchema {
  @ApiProperty({ example: 85, description: 'Numeric grade percentage (0-100) or null when not graded' })
  value: number | null
}


