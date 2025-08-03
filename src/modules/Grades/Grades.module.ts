import { Module } from "@nestjs/common";
import { GradesController } from "./Controllers/grades.controller";
import { GradesService } from "./Services/grades.service";
import { GradesRepo } from "./Repos/grades.repo";
import { GradesEntity } from "./Entities/grades.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssignmentModule } from "../assignments/assignments.module";
import { AssignmentSubmissionModule } from "../assignment-submissions/assignment-submission.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([GradesEntity]),
        AssignmentModule,
        AssignmentSubmissionModule
    ],
    controllers: [GradesController],
    providers: [GradesService, GradesRepo],
    exports: [GradesService]
})
export class GradesModule { }   