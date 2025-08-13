import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { StudentController } from './controllers/student.controller'
import { StudentEntity } from './entities/student.entity'
import { StudentRepository } from './repositories/student.repository'
import { StudentService } from './services/student.service'

@Module({
  imports: [TypeOrmModule.forFeature([StudentEntity])],
  controllers: [StudentController],
  providers: [StudentRepository, StudentService],
  exports: [StudentRepository, StudentService],
})
export class StudentsModule { } 