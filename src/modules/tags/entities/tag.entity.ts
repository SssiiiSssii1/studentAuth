import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('tags')
export class TagEntity extends AbstractEntity {
  @ApiProperty({
    example: 'Animation',
    description: 'The name of the tag',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string
}
