import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'
import { StudentRepository } from '@src/modules/students/repositories/student.repository'
import { AssignmentRepo } from '@src/modules/Assignmnets/Repositories/assignment.repo'
import { GradesEntity } from '@src/modules/Grades/Entities/grades.entity'


@Injectable()
export class AssignmentSubmissionRepository extends AbstractRepository<AssignmentSubmissionEntity> {
    constructor(
        private dataSource: DataSource,
        private studentRepository: StudentRepository,
        private assignmentRepository: AssignmentRepo
    ) {
        super(AssignmentSubmissionEntity, dataSource.createEntityManager())
    }

    async createSubmission(submission: CreateAssignmentSubmissionDto): Promise<AssignmentSubmissionEntity> {
        const assignment = await this.assignmentRepository.findOneBy({ id: submission.assignment_id });
        const student = await this.studentRepository.findOneBy({ id: submission.student_id });

        if (!assignment) throw new NotFoundException({ message: 'Assignment not found' });
        if (!student) throw new NotFoundException({ message: 'Student not found' });

        //To DO 
        // Check if the student is enrolled in the scheduled program of the assignment

        const existingSubmission = await this.findOne({
            where: {
                assignment: { id: submission.assignment_id },
                student: { id: submission.student_id },
            },
            relations: ['assignment', 'student'],
        });

        if (existingSubmission) {
            const grade = await this.dataSource
                .getRepository(GradesEntity)
                .findOne({
                    where: {
                        assignment: { id: submission.assignment_id },
                        student: { id: submission.student_id },
                    },
                });

            if (!grade) {
                throw new ConflictException('Submission already exists and not graded yet');
            }

            if (grade.gradePercentage >= 50) {
                throw new ConflictException('You already passed this assignment');
            }

            await this.dataSource.getRepository(GradesEntity).remove(grade);
            await this.remove(existingSubmission);
        }

        const newSubmission = this.create({
            ...submission,
            assignment,
            student,
        });

        return await this.save(newSubmission);
    }


    async viewSubmissionsByAssignment(assignmentId: string): Promise<any[]> {
        const submissions = await this.find({
            where: { assignment_id: assignmentId },
            relations: ['assignment', 'student'],
        });

        const gradeRepository = this.dataSource.getRepository(GradesEntity);

        const gradedSubmissions = await Promise.all(
            submissions.map(async (submission) => {
                const grade = await gradeRepository.findOne({
                    where: {
                        student: { id: submission.student_id },
                        assignment: { id: submission.assignment_id }
                    },
                });

                const status = grade
                    ? grade.gradePercentage < 50
                        ? 'Fail'
                        : 'Graded'
                    : 'Not-Submitted';

                return {
                    submissionId: submission.id,
                    studentName: `${submission.student.first_name} ${submission.student.last_name}`,
                    submittedAt: submission.submitted_at,
                    fileUrl: submission.submission_files,
                    comment: submission.comment,
                    grade: grade ? `${grade.gradePercentage}/100` : null,
                    status,
                };
            })
        );

        return gradedSubmissions;
    }

    async isSubmissionGraded(assignmentId: string, studentId: string): Promise<boolean> {
        const grade = await this.dataSource
            .getRepository(GradesEntity)
            .findOne({
                where: {
                    assignment: { id: assignmentId },
                    student: { id: studentId },
                },
            });

        return !!grade;
    }





} 