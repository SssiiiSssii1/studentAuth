import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity'
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'

@Injectable()
export class AssignmentSubmissionService extends AbstractService<AssignmentSubmissionEntity> {
    constructor(
        private readonly assignmentSubmissionRepository: AssignmentSubmissionRepository
    ) {
        super(assignmentSubmissionRepository)
    }

    async createSubmission(createDto: CreateAssignmentSubmissionDto): Promise<AssignmentSubmissionEntity> {
        return await this.assignmentSubmissionRepository.createSubmission(createDto)
    }

    async findAllSubmissions(): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.find({
            select: {
                assignment: {
                    id: true
                },
                student: {
                    id: true
                }
            },
            relations: ['assignment', 'student']
        })
    }

    async findSubmissionById(id: string): Promise<AssignmentSubmissionEntity | null> {
        return await this.assignmentSubmissionRepository.findOne({
            where: { id },
            relations: ['assignment', 'student']
        })
    }

    async findSubmissionsByAssignment(assignmentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.find({
            where: { assignment_id: assignmentId },
            relations: ['assignment', 'student']
        })
    }

    async findSubmissionsByStudent(studentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.find({
            where: { student_id: studentId },
            relations: ['assignment', 'student']
        })
    }

    async findSubmissionByAssignmentAndStudent(assignmentId: string, studentId: string): Promise<AssignmentSubmissionEntity | null> {
        return await this.assignmentSubmissionRepository.findOne({
            where: {
                assignment_id: assignmentId,
                student_id: studentId
            },
            relations: ['assignment', 'student']
        })
    }

    async checkIfStudentSubmittedAssignment(assignmentId: string, studentId: string): Promise<boolean> {
        const submission = await this.findSubmissionByAssignmentAndStudent(assignmentId, studentId)
        return submission ? true : false
    }

    async viewSubmissionsByAssignment(assignmentId: string): Promise<any[]> {
        return await this.assignmentSubmissionRepository.viewSubmissionsByAssignment(assignmentId)
    }

    async deleteSubmission(id: string): Promise<void> {
        const submission = await this.findSubmissionById(id);
        if (!submission) {
            throw new NotFoundException('Submission not found');
        }

        // Check if submission is already graded
        const isGraded = await this.assignmentSubmissionRepository.isSubmissionGraded(
            submission.assignment_id,
            submission.student_id
        );

        if (isGraded) {
            throw new ConflictException('Cannot delete graded submission');
        }

        await this.assignmentSubmissionRepository.delete(submission.id);
    }
} 