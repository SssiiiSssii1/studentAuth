import { Injectable } from '@nestjs/common'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { CreateStudentDto } from '../dtos'
import { StudentEntity } from '../entities/student.entity'
import { StudentRepository } from '../repositories/student.repository'

@Injectable()
export class StudentService extends AbstractService<StudentEntity> {

    constructor(private readonly studentRepository: StudentRepository,) {
        super(studentRepository)
    }

    async createStudent(createDto: CreateStudentDto): Promise<StudentEntity> {
        return await this.create(createDto)
    }
}