import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignmentEntity } from './entities/assignment.entity';
import { AssignmentService } from './services/assignment.service';
import { AssignmentController } from './controllers/assignment.controller';
import { AssignmentRepository } from './repositories/assignment.repository';
import { ScheduledProgramsModule } from '../scheduled-programs/scheduled-programs.module';
import { InstructorsModule } from '../instructors/instructors.module';
import { StudentsModule } from '../students/students.module';
import { GradesModule } from '../grades/grades.module';
import { AssignmentSubmissionModule } from '../assignment-submissions/assignment-submission.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([AssignmentEntity]),
        ScheduledProgramsModule,
        InstructorsModule,
        StudentsModule,
        forwardRef(() => GradesModule),
        forwardRef(() => AssignmentSubmissionModule),
    ],
    controllers: [AssignmentController],
    providers: [AssignmentService, AssignmentRepository],
    exports: [AssignmentService, AssignmentRepository],
})
export class AssignmentModule { }
