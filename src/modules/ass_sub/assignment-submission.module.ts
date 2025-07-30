import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AssignmentSubmissionEntity } from './entities/assignment-submission.entity'
import { AssignmentSubmissionController } from './controllers/assignment-submission.controller'
import { AssignmentSubmissionService } from './services/assignment-submission.service'
import { AssignmentSubmissionRepository } from './repositories/assignment-submission.repository'

@Module({
    imports: [TypeOrmModule.forFeature([AssignmentSubmissionEntity])],
    exports: [TypeOrmModule],
    controllers: [AssignmentSubmissionController],
    providers: [AssignmentSubmissionService, AssignmentSubmissionRepository],   
})
export class AssignmentSubmissionModule { } 