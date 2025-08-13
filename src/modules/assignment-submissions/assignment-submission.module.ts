import { Module, forwardRef } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AssignmentModule } from '../assignments/assignments.module'
import { GradesModule } from '../grades/grades.module'
import { StudentsModule } from '../students/students.module'
import { AssignmentSubmissionController } from './controllers/assignment-submission.controller'
import { AssignmentSubmissionEntity } from './entities/assignment-submission.entity'
import { AssignmentSubmissionRepository } from './repositories/assignment-submission.repository'
import { AssignmentSubmissionService } from './services/assignment-submission.service'

@Module({
    imports: [
        TypeOrmModule.forFeature([AssignmentSubmissionEntity]),
        forwardRef(() => AssignmentModule),
        StudentsModule,
        forwardRef(() => GradesModule),
    ],
    exports: [TypeOrmModule, AssignmentSubmissionRepository, AssignmentSubmissionService],
    controllers: [AssignmentSubmissionController],
    providers: [AssignmentSubmissionService, AssignmentSubmissionRepository],
})
export class AssignmentSubmissionModule { }
