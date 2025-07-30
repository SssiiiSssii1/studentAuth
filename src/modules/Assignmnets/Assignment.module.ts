import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignmentEntity } from './Entites/assignment.enitiy';
import { AssignmentService } from './services/Assignment.service';
import { AssignmentController } from './controllers/Assignmnet.controller';
import { AssignmentRepo } from './Repositories/assignment.repo';

@Module({
    imports: [TypeOrmModule.forFeature([AssignmentEntity])],
    controllers: [AssignmentController],
    providers: [AssignmentService, AssignmentRepo],
    exports: [AssignmentService, AssignmentRepo],
})
export class AssignmentModule { }
