import { Module } from "@nestjs/common";
import { GradesController } from "./Controllers/grades.contoller";
import { GradesService } from "./Services/grades.service";
import { GradesRepo } from "./Repos/grades.repo";
import { GradesEntity } from "./Entities/grades.entity";
import { TypeOrmModule } from "@nestjs/typeorm";

@Module({
    imports: [TypeOrmModule.forFeature([GradesEntity])],
    controllers: [GradesController],
    providers: [GradesService, GradesRepo],
    exports: [GradesService]
})
export class GradesModule { }   