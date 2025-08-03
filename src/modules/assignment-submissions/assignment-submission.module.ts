import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AssignmentSubmissionEntity } from './entities/assignment-submission.entity'
import { AssignmentSubmissionController } from './controllers/assignment-submission.controller'
import { AssignmentSubmissionService } from './services/assignment-submission.service'
import { AssignmentSubmissionRepository } from './repositories/assignment-submission.repository'
import { AssignmentModule } from '../assignments/assignments.module'
import { StudentsModule } from '../students/students.module'

@Module({
    imports: [
        TypeOrmModule.forFeature([AssignmentSubmissionEntity]),
        AssignmentModule,
        StudentsModule
    ],
    exports: [TypeOrmModule, AssignmentSubmissionRepository],
    controllers: [AssignmentSubmissionController],
    providers: [AssignmentSubmissionService, AssignmentSubmissionRepository],
})
export class AssignmentSubmissionModule { } 