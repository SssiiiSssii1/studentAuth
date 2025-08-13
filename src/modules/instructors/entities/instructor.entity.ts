import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, OneToMany } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { GradesEntity } from '@src/modules/grades/entities/grades.entity'

@Entity('instructors')
export class InstructorEntity extends AbstractEntity {
  @ApiProperty({
    example: 'John Smith',
    description: 'Full name of the instructor',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string

  @ApiProperty({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  email: string

  @ApiProperty({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  bio: string

  @OneToMany(() => AssignmentEntity, Assignment => Assignment.createdBy)
  assignments: AssignmentEntity[];

  @OneToMany(() => GradesEntity, grade => grade.gradedBy)
  grades: GradesEntity[];
}
