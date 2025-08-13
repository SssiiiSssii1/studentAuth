import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common'
import { AbstractService } from '@src/common'
import { InstructorService } from '@src/modules/instructors/services/instructor.service'
import { ScheduledProgramService } from '@src/modules/scheduled-programs/services/scheduled-program.service'
import { DeepPartial, Not } from 'typeorm'
import { CreateAssignmentDto } from '../dtos/create-assignment.dto'
import { UpdateAssDto } from '../dtos/update-assignment.dto'
import { AssignmentEntity } from '../entities/assignment.entity'
import { AssignmentRepository } from '../repositories/assignment.repository'
import { AssignmentSubmissionService } from '@src/modules/assignment-submissions/services/assignment-submission.service'
import { GradesService } from '@src/modules/grades/services/grades.service'
import { StudentService } from '@src/modules/students/services/student.service'

@Injectable()
export class AssignmentService extends AbstractService<AssignmentEntity> {
    constructor(
        private assignmentRepository: AssignmentRepository,
        private scheduledProgramService: ScheduledProgramService,
        private instructorService: InstructorService,
        private studentService: StudentService,
        private assignmentSubmissionService: AssignmentSubmissionService,
        @Inject(forwardRef(() => GradesService)) private gradesService: GradesService,
    ) {
        super(assignmentRepository)
    }

    async addAssignment(createAssignmentDto: CreateAssignmentDto): Promise<AssignmentEntity> {
        const scheduledProgram = await this.scheduledProgramService.findOneBy({
            id: createAssignmentDto.scheduledProgramId,
        })

        const instructor = await this.instructorService.findOneBy({
            id: createAssignmentDto.createdById,
        })

        const existingAssignment = await this.exists({ title: createAssignmentDto.title })
        if (existingAssignment) {
            throw new BadRequestException(
                `Assignment with title "${createAssignmentDto.title}" already exists`,
            )
        }

        if (createAssignmentDto.endDate < createAssignmentDto.startDate) {
            throw new BadRequestException('End date must be after start date')
        }

        if (
            createAssignmentDto.startDate < scheduledProgram.start_date ||
            createAssignmentDto.endDate > scheduledProgram.end_date
        ) {
            throw new BadRequestException('Assignment dates must be within scheduled program dates')
        }

        const assignmentData: DeepPartial<AssignmentEntity> = {
            title: createAssignmentDto.title,
            requirements: createAssignmentDto.requirements,
            startDate: createAssignmentDto.startDate,
            endDate: createAssignmentDto.endDate,
            scheduledProgram: scheduledProgram,
            createdBy: instructor,
        }

        return await this.create(assignmentData)
    }

    async editAssignment(
        id: string,
        updateAssignmentDto: UpdateAssDto,
    ): Promise<AssignmentEntity | null> {
        const existingAssignment = await this.findOneBy({ id })

        if (updateAssignmentDto.title) {
            const existingAssignmentWithTitle = await this.exists({
                title: updateAssignmentDto.title,
                id: Not(id),
            })
            if (existingAssignmentWithTitle) {
                throw new BadRequestException(
                    `Assignment with title "${updateAssignmentDto.title}" already exists`,
                )
            }
        }

        const startDate = updateAssignmentDto.startDate || existingAssignment.startDate
        const endDate = updateAssignmentDto.endDate || existingAssignment.endDate

        if (endDate < startDate) {
            throw new BadRequestException('End date must be after start date')
        }

        const scheduledProgram = await this.scheduledProgramService.findOneBy({
            id: existingAssignment.scheduledProgramId,
        })
        if (startDate < scheduledProgram.start_date || endDate > scheduledProgram.end_date) {
            throw new BadRequestException('Assignment dates must be within scheduled program dates')
        }

        const updateData: Partial<AssignmentEntity> = {}
        if (updateAssignmentDto.title) updateData.title = updateAssignmentDto.title
        if (updateAssignmentDto.requirements) updateData.requirements = updateAssignmentDto.requirements
        if (updateAssignmentDto.startDate) updateData.startDate = updateAssignmentDto.startDate
        if (updateAssignmentDto.endDate) updateData.endDate = updateAssignmentDto.endDate

        return await this.updateBy({ id }, updateData)
    }

    async deleteAssignment(id: string): Promise<void> {
        await this.deleteBy({ id })
    }

    async findAssignmentById(id: string): Promise<AssignmentEntity | null> {
        return await this.findOneByWithRelations({ id }, ['scheduledProgram', 'createdBy'])
    }

    async findAssignmentWithSubmissions(assignmentId: string): Promise<{
        assignment: AssignmentEntity
        submissions: Array<{
            studentName: string
            status: 'graded' | 'not-graded' | 'not-started'
            submittedOn: Date | null
            submissionFiles: any[] | null
            comments: string | null
            gradeScore: number | null
            feedback: string | null
        }>
    }> {
        const assignment = await this.findAssignmentById(assignmentId)
        if (!assignment) {
            throw new NotFoundException('Assignment not found')
        }

        const submissions = await this.assignmentSubmissionService.findSubmissionsByAssignment(
            assignmentId,
        )

        const now = new Date()
        const isNotStarted = now < assignment.startDate

        const enriched = await Promise.all(
            submissions.map(async submission => {
                const grade = await this.gradesService.findOneWithRelations({
                    assignment: { id: assignmentId },
                    student: { id: submission.student_id },
                })

                let status: 'graded' | 'not-graded' | 'not-started'
                if (isNotStarted) status = 'not-started'
                else if (grade) status = 'graded'
                else status = 'not-graded'

                return {
                    studentName: `${submission.student.first_name} ${submission.student.last_name}`,
                    student_id: submission.student_id,
                    status,
                    submittedOn: submission.submitted_at ?? null,
                    submissionFiles: submission.submission_files ?? null,
                    comments: submission.comment ?? null,
                    gradeScore: grade?.gradePercentage ?? null,
                    feedback: grade?.feedback ?? null,
                }
            }),
        )

        return { assignment, submissions: enriched }
    }
}
