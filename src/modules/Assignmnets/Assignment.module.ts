import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignmentEntity } from './Entites/assignment.enitiy';
import { AssignmentService } from './services/Assignment.service';
import { AssignmentController } from './controllers/Assignmnet.controller';
import { AssignmentRepo } from './Repositories/assignment.repo';
import { ScheduledProgramsModule } from '../scheduled-programs/scheduled-programs.module';
import { InstructorsModule } from '../instructors/instructors.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([AssignmentEntity]),
        ScheduledProgramsModule,
        InstructorsModule
    ],
    controllers: [AssignmentController],
    providers: [AssignmentService, AssignmentRepo],
    exports: [AssignmentService, AssignmentRepo],
})
export class AssignmentModule { }
