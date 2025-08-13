import {
    BadRequestException,
    ConflictException,
    Inject,
    Injectable,
    NotFoundException,
    forwardRef,
} from '@nestjs/common'
import { AbstractService } from '@src/common'
import { AssignmentSubmissionService } from '@src/modules/assignment-submissions/services/assignment-submission.service'
import { AssignmentService } from '@src/modules/assignments/services/assignment.service'
import { GradesDto } from '../dtos/grades.dto'
import { UpdateGradeDto } from '../dtos/updateGrade.dto'
import { GradesEntity } from '../entities/grades.entity'
import { GradesRepository } from '../repositories/grades.repository'

@Injectable()
export class GradesService extends AbstractService<GradesEntity> {
    constructor(
        private readonly gradesRepository: GradesRepository,
        @Inject(forwardRef(() => AssignmentSubmissionService))
        private readonly assignmentSubmissionService: AssignmentSubmissionService,
        @Inject(forwardRef(() => AssignmentService))
        private readonly assignmentService: AssignmentService,
    ) {
        super(gradesRepository)
    }

    async createGrade(dto: GradesDto): Promise<GradesEntity> {
        const submission = await this.assignmentSubmissionService.findSubmissionByAssignmentAndStudent(
            dto.assignmentId,
            dto.studentId,
        )

        if (!submission) {
            throw new BadRequestException('Student has not submitted this assignment')
        }

        const assignment = await this.assignmentService.findAssignmentById(dto.assignmentId)

        if (!assignment) {
            throw new NotFoundException('Assignment not found')
        }

        const existingGrade = await this.exists({
            assignment: { id: dto.assignmentId },
            student: { id: dto.studentId },
        })

        if (existingGrade) {
            throw new ConflictException(
                'Grade already exists for this submission, use updateGrade to update it',
            )
        }

        const status = dto.gradePercentage < 50 ? 'fail' : 'graded'

        const gradeData = {
            gradePercentage: dto.gradePercentage,
            feedback: dto.feedback,
            status,
            assignmentId: dto.assignmentId,
            studentId: dto.studentId,
            gradedById: dto.gradedById,
            gradeAt: new Date(),
        }

        return await this.create(gradeData)
    }

    async updateGrade(
        studentId: string,
        assignmentId: string,
        grade: UpdateGradeDto,
    ): Promise<GradesEntity | null> {
        const status = grade.gradePercentage < 50 ? 'fail' : 'graded'

        const result = await this.updateBy(
            {
                assignment: { id: assignmentId },
                student: { id: studentId },
            },
            {
                gradePercentage: grade.gradePercentage,
                feedback: grade.feedback,
                status,
            },
        )

        return result
    }

    async updateFeedback(
        studentId: string,
        assignmentId: string,
        feedback: string,
    ): Promise<GradesEntity> {
        const result = await this.updateBy(
            {
                assignment: { id: assignmentId },
                student: { id: studentId },
            },
            { feedback },
        )

        if (!result) {
            throw new NotFoundException('Grade not found')
        }

        return result
    }

    async getGrade(studentId: string, assignmentId: string): Promise<number> {
        const grade = await this.gradesRepository.findOne({
            where: {
                student: { id: studentId },
                assignment: { id: assignmentId },
            },
            relations: ['gradedBy', 'student', 'assignment'],
        })

        if (!grade) {
            throw new NotFoundException('Grade not found')
        }

        return grade.gradePercentage
    }

    async getFeedback(studentId: string, assignmentId: string): Promise<string> {
        const grade = await this.gradesRepository.findOne({
            where: {
                assignment: { id: assignmentId },
                student: { id: studentId },
            },
            relations: ['assignment', 'student'],
        })

        if (!grade) {
            throw new NotFoundException('Grade not found')
        }

        return grade.feedback
    }
}
