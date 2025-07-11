import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { InstructorEntity } from './entities/instructor.entity'
import { InstructorRepository } from './repositories/instructor.repository'

@Module({
  imports: [TypeOrmModule.forFeature([InstructorEntity])],
  providers: [InstructorRepository],
  exports: [InstructorRepository],
})
export class InstructorsModule { }
