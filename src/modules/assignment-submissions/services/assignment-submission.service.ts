import {
    ConflictException,
    Inject,
    Injectable,
    NotFoundException,
    forwardRef,
} from '@nestjs/common'
import { AssignmentService } from '@src/modules/assignments/services/assignment.service'
import { GradesService } from '@src/modules/grades/services/grades.service'
import { StudentService } from '@src/modules/students/services/student.service'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity'
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository'

@Injectable()
export class AssignmentSubmissionService extends AbstractService<AssignmentSubmissionEntity> {
    constructor(
        private readonly assignmentSubmissionRepository: AssignmentSubmissionRepository,
        @Inject(forwardRef(() => AssignmentService))
        private readonly assignmentService: AssignmentService,
        private readonly studentService: StudentService,
        @Inject(forwardRef(() => GradesService))
        private readonly gradesService: GradesService,
    ) {
        super(assignmentSubmissionRepository)
    }

    async createSubmission(
        createDto: CreateAssignmentSubmissionDto,
    ): Promise<AssignmentSubmissionEntity> {
        await this.assignmentService.findOneBy({ id: createDto.assignment_id })

        await this.studentService.findOneBy({ id: createDto.student_id })

        // TODO: Check if the student is enrolled in the scheduled program of the assignment

        const existingSubmission = await this.findOneWithRelations(
            {
                assignment_id: createDto.assignment_id,
                student_id: createDto.student_id,
            },
            ['assignment', 'student'],
        )

        if (existingSubmission) {
            // Check if there's a grade for this submission
            const existingGrade = await this.gradesService.exists({
                assignment: { id: createDto.assignment_id },
                student: { id: createDto.student_id },
            })

            if (!existingGrade) {
                throw new ConflictException('Submission already exists and not graded yet')
            }

            // Check if student already passed
            const grade = await this.gradesService.findOneWithRelations({
                assignment: { id: createDto.assignment_id },
                student: { id: createDto.student_id },
            })

            if (grade && grade.gradePercentage >= 50) {
                throw new ConflictException('You already passed this assignment')
            }

            // Delete existing grade and submission to allow resubmission
            if (grade) {
                await this.gradesService.deleteBy({ id: grade.id })
            }
            await this.deleteBy({ id: existingSubmission.id })
        }

        // Create new submission using abstract service method
        const submissionData = {
            assignment_id: createDto.assignment_id,
            student_id: createDto.student_id,
            submission_files: createDto.submission_files,
            submitted_at: new Date(),
            comment: createDto.comment,
        }

        return await this.create(submissionData)
    }

    async findAllSubmissions(): Promise<AssignmentSubmissionEntity[]> {
        return await this.findMany({}, ['assignment', 'student'])
    }

    async findSubmissionById(id: string): Promise<AssignmentSubmissionEntity> {
        const submission = await this.findOneWithRelations({ id }, ['assignment', 'student'])

        if (!submission) {
            throw new NotFoundException('Submission not found')
        }

        return submission
    }

    async findSubmissionsByAssignment(assignmentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.findMany({ assignment_id: assignmentId }, ['assignment', 'student'])
    }

    async findSubmissionsByStudent(studentId: string): Promise<AssignmentSubmissionEntity[]> {
        return await this.findMany({ student_id: studentId }, ['assignment', 'student'])
    }

    async findSubmissionByAssignmentAndStudent(
        assignmentId: string,
        studentId: string,
    ): Promise<AssignmentSubmissionEntity | null> {
        return await this.findOneWithRelations(
            {
                assignment_id: assignmentId,
                student_id: studentId,
            },
            ['assignment', 'student'],
        )
    }

    async listSubmissions(params: {
        assignmentId?: string
        studentId?: string
    }): Promise<AssignmentSubmissionEntity | AssignmentSubmissionEntity[]> {
        const { assignmentId, studentId } = params

        if (assignmentId && studentId) {
            const submission = await this.findSubmissionByAssignmentAndStudent(
                assignmentId,
                studentId,
            )
            if (!submission) {
                throw new NotFoundException('Submission not found for this assignment and student')
            }
            return submission
        }

        if (assignmentId) {
            return this.findSubmissionsByAssignment(assignmentId)
        }

        if (studentId) {
            return this.findSubmissionsByStudent(studentId)
        }

        return this.findAllSubmissions()
    }

    async checkIfStudentSubmittedAssignment(
        assignmentId: string,
        studentId: string,
    ): Promise<boolean> {
        return await this.exists({
            assignment_id: assignmentId,
            student_id: studentId,
        })
    }

    async viewSubmissionsByAssignment(assignmentId: string): Promise<any[]> {
        const submissions = await this.findMany({ assignment_id: assignmentId }, [
            'assignment',
            'student',
        ])

        const gradedSubmissions = await Promise.all(
            submissions.map(async submission => {
                const grade = await this.gradesService.findOneWithRelations({
                    student: { id: submission.student_id },
                    assignment: { id: submission.assignment_id },
                })

                const status = grade ? (grade.gradePercentage < 50 ? 'Fail' : 'Pass') : 'Not-Submitted'

                return {
                    submissionId: submission.id,
                    studentName: `${submission.student.first_name} ${submission.student.last_name}`,
                    submittedAt: submission.submitted_at,
                    fileUrl: submission.submission_files,
                    comment: submission.comment,
                    grade: grade ? `${grade.gradePercentage}/100` : null,
                    status,
                }
            }),
        )

        return gradedSubmissions
    }

    async deleteSubmission(id: string): Promise<void> {
        const submission = await this.findSubmissionById(id)

        // Check if submission is already graded
        if (!submission) {
            throw new NotFoundException('Submission not found')
        }
        const isGraded = await this.isSubmissionGraded(submission.assignment_id, submission.student_id)

        if (isGraded) {
            throw new ConflictException('Cannot delete graded submission')
        }

        await this.assignmentSubmissionRepository.delete(id)
    }

    async isSubmissionGraded(assignmentId: string, studentId: string): Promise<boolean> {
        return await this.gradesService.exists({
            assignment: { id: assignmentId },
            student: { id: studentId },
        } as any)
    }
}
