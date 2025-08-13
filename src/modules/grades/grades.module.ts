import { Module, forwardRef } from "@nestjs/common";
import { GradesController } from "./controllers/grades.controller";
import { GradesService } from "./services/grades.service";
import { GradesRepository } from "./repositories/grades.repository";
import { GradesEntity } from "./entities/grades.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssignmentModule } from "../assignments/assignments.module";
import { AssignmentSubmissionModule } from "../assignment-submissions/assignment-submission.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([GradesEntity]),
        forwardRef(() => AssignmentModule),
        forwardRef(() => AssignmentSubmissionModule)
    ],
    controllers: [GradesController],
    providers: [GradesService, GradesRepository],
    exports: [GradesService]
})
export class GradesModule { }   