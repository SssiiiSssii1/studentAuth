import { Injectable } from "@nestjs/common";
import { GradesRepo } from "../Repos/grades.repo";
import { GradesDTO } from "../DTOs/grades.dto";
import { UpdateGradeDTO } from "../DTOs/updateGrade.dto";
import { AbstractService } from "@src/common";
import { GradesEntity } from "../Entities/grades.entity";

@Injectable()
export class GradesService extends AbstractService<GradesEntity> {
    constructor(private readonly gradesRepo: GradesRepo) {
        super(gradesRepo);
    }

    async createGrade(grade: GradesDTO): Promise<GradesEntity> {
        const newGrade = await this.gradesRepo.createGrade(grade);
        return newGrade;
    }

    async updateGrade(studentId: string, assignmentId: string, grade: UpdateGradeDTO): Promise<GradesEntity | null> {
        const updatedGrade = await this.gradesRepo.updateGrade(assignmentId, studentId, grade);
        return updatedGrade;
    }

    async updateFeedback(studentId: string, assignmentId: string, feedback: string): Promise<GradesEntity | null> {
        const updatedFeedback = await this.gradesRepo.updateFeedback(assignmentId, studentId, feedback);
        return updatedFeedback;
    }

    async getGrade(studentId: string, assignmentId: string): Promise<number | undefined> {  
        const grade = await this.gradesRepo.getGrade(studentId, assignmentId);
        return grade?.gradePercentage || undefined;
    }

    async getFeedback(studentId: string, assignmentId: string): Promise<string | undefined> {
        const feedback = await this.gradesRepo.getFeedback(assignmentId, studentId);
        return feedback || undefined;
    }
}