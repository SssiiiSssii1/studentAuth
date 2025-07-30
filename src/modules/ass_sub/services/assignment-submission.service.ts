import { Injectable } from '@nestjs/common'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity'
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'

@Injectable()
export class AssignmentSubmissionService extends AbstractService<AssignmentSubmissionEntity> {
    constructor(private readonly assignmentSubmissionRepository: AssignmentSubmissionRepository) {
        super(assignmentSubmissionRepository)
    }

    async createSubmission(createDto: CreateAssignmentSubmissionDto): Promise<AssignmentSubmissionEntity> {
        return await this.assignmentSubmissionRepository.createSubmission(createDto)
    }

    async findAllSubmissions(): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.findAllSubmissions()
    }

    async findSubmissionById(id: string): Promise<AssignmentSubmissionEntity | null> {
        return await this.assignmentSubmissionRepository.findSubmissionById(id)
    }

    async findSubmissionsByAssignment(assignmentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.findSubmissionsByAssignment(assignmentId)
    }

    async findSubmissionsByStudent(studentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.assignmentSubmissionRepository.findSubmissionsByStudent(studentId)
    }

    async findSubmissionByAssignmentAndStudent(assignmentId: string, studentId: string): Promise<AssignmentSubmissionEntity | null> {
        return await this.assignmentSubmissionRepository.findSubmissionByAssignmentAndStudent(assignmentId, studentId)
    }

    async checkIfStudentSubmittedAssignment(assignmentId: string, studentId: string): Promise<boolean> {
        const submission = await this.assignmentSubmissionRepository.findSubmissionByAssignmentAndStudent(assignmentId, studentId)
        return submission ? true : false
    }

    async viewSubmissionsByAssignment(assignmentId: string): Promise<any[]> {
        return await this.assignmentSubmissionRepository.viewSubmissionsByAssignment(assignmentId)
    }

    async deleteSubmission(id: string): Promise<void> {
        return await this.assignmentSubmissionRepository.deleteSubmission(id)
    }
} 