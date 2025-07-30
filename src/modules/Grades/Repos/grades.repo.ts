import { AbstractRepository } from "@src/common";
import { GradesEntity } from "../Entities/grades.entity";
import { DataSource } from "typeorm";
import { GradesDTO } from "../DTOs/grades.dto";
import { UpdateGradeDTO } from "../DTOs/updateGrade.dto";
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { AssignmentSubmissionEntity } from "@src/modules/ass_sub/entities/assignment-submission.entity";
import { AssignmentEntity } from "@src/modules/Assignmnets/Entites/assignment.enitiy";

@Injectable()
export class GradesRepo extends AbstractRepository<GradesEntity> {
    constructor(private dataSource: DataSource) { super(GradesEntity, dataSource.createEntityManager()) }

    async createGrade(dto: GradesDTO): Promise<GradesEntity> {
        const submissionRepo = this.dataSource.getRepository(AssignmentSubmissionEntity);
        const assignmentRepo = this.dataSource.getRepository(AssignmentEntity);

        const submission = await submissionRepo.findOne({
            where: {
                assignment: { id: dto.assignmentId },
                student: { id: dto.studentId },
            },
            relations: ['assignment', 'student',],
        });

        const assignment = await assignmentRepo.findOne({
            where: { id: dto.assignmentId },
            relations: ['createdBy'],
        });

        if (!assignment) {
            throw new NotFoundException('Assignment not found');
        }


        if (!submission) {
            throw new BadRequestException('Student has not submitted this assignment');
        }

        const existingGrade = await this.findOne({
            where: {
                assignment: { id: dto.assignmentId },
                student: { id: dto.studentId },
            },
        });

        if (existingGrade) {
            throw new ConflictException({ message: 'Grade already exists for this submission, use updateGrade to update it' });
        }
        const status = dto.gradePercentage < 50 ? 'fail' : 'graded';


        const grade = this.create({
            ...dto,
            status,
            assignment: submission.assignment,
            student: submission.student,
            gradedBy: assignment.createdBy,


        });

        return await this.save(grade);
    }

        async updateGrade(assignmentId: string, studentId: string, grade: UpdateGradeDTO): Promise<GradesEntity | null> {
            const gradeToUpdate = await this.findOne({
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

            await this.update(gradeToUpdate.id, updateData);

            return await this.findOne({
                where: {
                    assignment: { id: assignmentId },
                    student: { id: studentId }
                },
                relations: ['gradedBy', 'student', 'assignment']
            });
        }
    async updateFeedback(assignmentId: string, studentId: string, feedback: string): Promise<GradesEntity | null> { 
        const gradeToUpdate = await this.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy']
        });

        if (!gradeToUpdate) {
            throw new NotFoundException({ message: 'Grade not found' });
        }

        await this.update(gradeToUpdate.id, { feedback });

        return await this.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId }
            },
            relations: ['gradedBy', 'student', 'assignment']
        });
    }

    async getGrade(studentId: string, assignmentId: string): Promise<GradesEntity | null> {
        const grade = await this.findOne({
            where: {
                student: { id: studentId },
                assignment: { id: assignmentId }
            },
            relations: ['gradedBy', 'student', 'assignment']
        });

        if (!grade) {
            return null;
        }

        return grade;
    }

    async getFeedback(assignmentId: string, studentId: string): Promise<string | null> {
        const grade = await this.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId },
            },
            relations: ['assignment', 'student'],
        });
        return grade?.feedback || null;
        
    }
    
}