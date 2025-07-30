import { GradesEntity } from '../Entities/grades.entity';
import { AssignmentEntity } from '@src/modules/Assignmnets/Entites/assignment.enitiy';
import { StudentEntity } from '@src/modules/students/entities/student.entity';
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity';
import { AssignmentSubmissionEntity } from '@src/modules/ass_sub/entities/assignment-submission.entity';
import { GradesDTO } from '../DTOs/grades.dto';
import { UpdateGradeDTO } from '../DTOs/updateGrade.dto';

export class GradesTestHelpers {
    static createMockGradeEntity(overrides?: Partial<GradesEntity>): GradesEntity {
        const defaultEntity: GradesEntity = {
            id: 'grade-123',
            gradePercentage: 85,
            feedback: 'Excellent work! Well-structured code and comprehensive documentation.',
            status: 'graded',
            assignmentId: 'assignment-123',
            studentId: 'student-123',
            gradedById: 'instructor-123',
            gradeAt: new Date('2024-01-15T10:30:00.000Z'),
            createdAt: new Date('2024-01-15T10:30:00.000Z'),
            updatedAt: new Date('2024-01-15T10:30:00.000Z'),
            assignment: this.createMockAssignment(),
            student: this.createMockStudent(),
            gradedBy: this.createMockInstructor(),
        };

        return { ...defaultEntity, ...overrides };
    }

    static createMockAssignment(overrides?: Partial<AssignmentEntity>): AssignmentEntity {
        const defaultAssignment = {
            id: 'assignment-123',
            title: 'Final Project Assignment',
            requirements: 'Build a comprehensive web application with authentication and database integration',
            startDate: new Date('2024-01-01T00:00:00.000Z'),
            endDate: new Date('2024-01-15T23:59:59.000Z'),
            scheduledProgramId: 'program-123',
            createdById: 'instructor-123',
            createdAt: new Date('2023-12-15T10:00:00.000Z'),
            updatedAt: new Date('2023-12-15T10:00:00.000Z'),
            createdBy: this.createMockInstructor(),
        } as AssignmentEntity;

        return { ...defaultAssignment, ...overrides };
    }

    static createMockStudent(overrides?: Partial<StudentEntity>): StudentEntity {
        const defaultStudent = {
            id: 'student-123',
            name: 'John Doe',
            email: 'john.doe@example.com',
            phoneNumber: '+1234567890',
            enrollmentNumber: 'STU2024001',
            createdAt: new Date('2023-11-01T10:00:00.000Z'),
            updatedAt: new Date('2023-11-01T10:00:00.000Z'),
        } as StudentEntity;

        return { ...defaultStudent, ...overrides };
    }

    static createMockInstructor(overrides?: Partial<InstructorEntity>): InstructorEntity {
        const defaultInstructor = {
            id: 'instructor-123',
            name: 'Dr. Jane Smith',
            email: 'jane.smith@example.com',
            phoneNumber: '+1987654321',
            department: 'Computer Science',
            createdAt: new Date('2023-10-01T10:00:00.000Z'),
            updatedAt: new Date('2023-10-01T10:00:00.000Z'),
        } as InstructorEntity;

        return { ...defaultInstructor, ...overrides };
    }

    static createMockSubmission(overrides?: Partial<AssignmentSubmissionEntity>): AssignmentSubmissionEntity {
        const defaultSubmission = {
            id: 'submission-123',
            assignmentId: 'assignment-123',
            studentId: 'student-123',
            submissionDate: new Date('2024-01-14T18:30:00.000Z'),
            status: 'submitted',
            submissionUrl: 'https://github.com/johndoe/final-project',
            createdAt: new Date('2024-01-14T18:30:00.000Z'),
            updatedAt: new Date('2024-01-14T18:30:00.000Z'),
            assignment: this.createMockAssignment(),
            student: this.createMockStudent(),
        } as AssignmentSubmissionEntity;

        return { ...defaultSubmission, ...overrides };
    }

    static createMockGradeDTO(overrides?: Partial<GradesDTO>): GradesDTO {
        const defaultDTO: GradesDTO = {
            gradePercentage: 85,
            feedback: 'Excellent work! Well-structured code and comprehensive documentation.',
            assignmentId: 'assignment-123',
            studentId: 'student-123',
            gradedById: 'instructor-123',
        };

        return { ...defaultDTO, ...overrides };
    }

    static createMockUpdateGradeDTO(overrides?: Partial<UpdateGradeDTO>): UpdateGradeDTO {
        const defaultDTO: UpdateGradeDTO = {
            gradePercentage: 92,
            feedback: 'Outstanding improvement! The implementation shows deep understanding.',
        };

        return { ...defaultDTO, ...overrides };
    }

    static createGradeArray(count: number): GradesEntity[] {
        return Array.from({ length: count }, (_, index) =>
            this.createMockGradeEntity({
                id: `grade-${index + 1}`,
                gradePercentage: Math.floor(Math.random() * 101), // Random grade 0-100
                feedback: `Feedback for grade ${index + 1}`,
                status: Math.random() > 0.5 ? 'graded' : 'fail',
                assignmentId: `assignment-${index + 1}`,
                studentId: `student-${index + 1}`,
            })
        );
    }

    static getGradeScenarios() {
        return {
            passing: {
                gradePercentage: 85,
                expectedStatus: 'graded',
                description: 'passing grade above 50%'
            },
            failing: {
                gradePercentage: 40,
                expectedStatus: 'fail',
                description: 'failing grade below 50%'
            },
            boundary: {
                gradePercentage: 50,
                expectedStatus: 'graded',
                description: 'boundary grade exactly 50%'
            },
            perfect: {
                gradePercentage: 100,
                expectedStatus: 'graded',
                description: 'perfect grade 100%'
            },
            zero: {
                gradePercentage: 0,
                expectedStatus: 'fail',
                description: 'zero grade 0%'
            }
        };
    }

    static getFeedbackScenarios() {
        return {
            empty: '',
            short: 'Good work!',
            medium: 'Great job on this assignment. The code is well-structured and meets all requirements.',
            long: 'This is an excellent submission that demonstrates a deep understanding of the concepts. The code is well-organized, follows best practices, and includes comprehensive error handling. The documentation is thorough and the implementation is efficient. Areas for improvement include adding more unit tests and considering edge cases in the validation logic.',
            withSpecialChars: 'Great work! 🎉 Code quality: A+. Areas to improve: test coverage (90% → 95%).',
            multiline: `Excellent work on this assignment!

Strengths:
- Clean, readable code
- Good error handling
- Comprehensive documentation

Areas for improvement:
- Add more unit tests
- Consider edge cases
- Optimize performance

Overall grade: A`,
        };
    }

    static getInvalidScenarios() {
        return {
            negativeGrade: -10,
            aboveMaxGrade: 110,
            nonIntegerGrade: 85.7,
            nullGrade: null,
            undefinedGrade: undefined,
        };
    }

    static createBulkGradeData(assignments: string[], students: string[]) {
        const grades: GradesDTO[] = [];
        assignments.forEach(assignmentId => {
            students.forEach(studentId => {
                grades.push(this.createMockGradeDTO({
                    assignmentId,
                    studentId,
                    gradePercentage: Math.floor(Math.random() * 101),
                }));
            });
        });
        return grades;
    }

    static createGradeStatistics(grades: GradesEntity[]) {
        const total = grades.length;
        const passed = grades.filter(g => g.gradePercentage >= 50).length;
        const failed = total - passed;
        const average = total > 0 ? grades.reduce((sum, g) => sum + g.gradePercentage, 0) / total : 0;
        const highest = total > 0 ? Math.max(...grades.map(g => g.gradePercentage)) : 0;
        const lowest = total > 0 ? Math.min(...grades.map(g => g.gradePercentage)) : 0;

        return {
            total,
            passed,
            failed,
            passRate: total > 0 ? (passed / total) * 100 : 0,
            average: Math.round(average * 100) / 100,
            highest,
            lowest,
        };
    }

    static validateGradeConstraints(grade: Partial<GradesEntity>): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (grade.gradePercentage !== undefined) {
            if (grade.gradePercentage < 0) {
                errors.push('Grade percentage cannot be negative');
            }
            if (grade.gradePercentage > 100) {
                errors.push('Grade percentage cannot exceed 100');
            }
            if (!Number.isInteger(grade.gradePercentage)) {
                errors.push('Grade percentage must be an integer');
            }
        }

        if (grade.feedback !== undefined) {
            if (typeof grade.feedback !== 'string') {
                errors.push('Feedback must be a string');
            }
            if (grade.feedback.length > 2000) {
                errors.push('Feedback cannot exceed 2000 characters');
            }
        }

        if (grade.status !== undefined) {
            const validStatuses = ['not-submitted', 'graded', 'fail'];
            if (!validStatuses.includes(grade.status)) {
                errors.push(`Status must be one of: ${validStatuses.join(', ')}`);
            }
        }

        return {
            valid: errors.length === 0,
            errors,
        };
    }
}