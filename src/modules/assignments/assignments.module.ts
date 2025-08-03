import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignmentEntity } from './entities/assignment.entity';
import { AssignmentService } from './services/assignment.service';
import { AssignmentController } from './controllers/assignment.controller';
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
