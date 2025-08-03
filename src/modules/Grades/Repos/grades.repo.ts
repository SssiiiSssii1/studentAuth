import { AbstractRepository } from "@src/common";
import { GradesEntity } from "../Entities/grades.entity";
import { DataSource } from "typeorm";
import { GradesDTO } from "../DTOs/grades.dto";
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { AssignmentSubmissionRepository } from "@src/modules/assignment-submissions/repositories/assignment-submission.repository";
import { AssignmentRepo } from "@src/modules/assignments/Repositories/assignment.repo";

@Injectable()
export class GradesRepo extends AbstractRepository<GradesEntity> {
    constructor(
        private dataSource: DataSource,
        private assignmentSubmissionRepository: AssignmentSubmissionRepository,
        private assignmentRepository: AssignmentRepo
    ) {
        super(GradesEntity, dataSource.createEntityManager())
    }

    async createGrade(dto: GradesDTO): Promise<GradesEntity> {
        const submission = await this.assignmentSubmissionRepository.findOne({
            where: {
                assignment: { id: dto.assignmentId },
                student: { id: dto.studentId },
            },
            relations: ['assignment', 'student',],
        });

        const assignment = await this.assignmentRepository.findOne({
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







}