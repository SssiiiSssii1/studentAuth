import { Injectable, NotFoundException } from "@nestjs/common";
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
        const gradeToUpdate = await this.gradesRepo.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy']
        });

        if (!gradeToUpdate) {
            throw new NotFoundException({ message: 'Grade not found' });
        }

        const status = grade.gradePercentage < 50 ? 'fail' : 'graded';

        // Only update the fields that are allowed to be updated
        const updateData: Partial<GradesEntity> = {
            gradePercentage: grade.gradePercentage,
            feedback: grade.feedback,
            status
        };

        await this.gradesRepo.update(gradeToUpdate.id, updateData);

        return await this.gradesRepo.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy', 'student', 'assignment']
        });
    }

    async updateFeedback(studentId: string, assignmentId: string, feedback: string): Promise<GradesEntity | null> {
        const gradeToUpdate = await this.gradesRepo.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy']
        });

        if (!gradeToUpdate) {
            throw new NotFoundException({ message: 'Grade not found' });
        }

        await this.gradesRepo.update(gradeToUpdate.id, { feedback });

        return await this.gradesRepo.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy', 'student', 'assignment']
        });
    }

    async getGrade(studentId: string, assignmentId: string): Promise<number | null> {
        const grade = await this.gradesRepo.findOne({
            where: {
                student: { id: studentId },
                assignment: { id: assignmentId }
            },
            relations: ['gradedBy', 'student', 'assignment']
        });

        if (!grade) {
            return null;
        }

        return grade?.gradePercentage || null;
    }

    async getFeedback(studentId: string, assignmentId: string): Promise<string | null> {
        const grade = await this.gradesRepo.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId },
            },
            relations: ['assignment', 'student'],
        });
        return grade?.feedback || null;
    }
}