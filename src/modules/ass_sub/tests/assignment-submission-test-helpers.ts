import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity';
import { AssignmentEntity } from '@src/modules/Assignmnets/Entites/assignment.enitiy';
import { StudentEntity } from '@src/modules/students/entities/student.entity';
import { CreateAssignmentSubmissionDto, SubmissionFileDto } from '../dtos/assignment-submission.dto';

export class AssignmentSubmissionTestHelpers {
    static createMockSubmissionEntity(overrides?: Partial<AssignmentSubmissionEntity>): AssignmentSubmissionEntity {
        const defaultEntity: AssignmentSubmissionEntity = {
            id: 'submission-123',
            assignment_id: 'assignment-123',
            student_id: 'student-123',
            assignment: this.createMockAssignment(),
            student: this.createMockStudent(),
            submission_files: [
                {
                    filename: 'project_report.pdf',
                    url: 'https://storage.example.com/files/project_report.pdf',
                    size: 2048576,
                    type: 'application/pdf'
                }
            ],
            submitted_at: new Date('2024-01-14T18:30:00.000Z'),
            comment: 'This is my assignment submission with all required components.',
            createdAt: new Date('2024-01-14T18:30:00.000Z'),
            updatedAt: new Date('2024-01-14T18:30:00.000Z'),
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
        } as AssignmentEntity;

        return { ...defaultAssignment, ...overrides };
    }

    static createMockStudent(overrides?: Partial<StudentEntity>): StudentEntity {
        const defaultStudent = {
            id: 'student-123',
            first_name: 'John',
            last_name: 'Doe',
            email: 'john.doe@example.com',
            phone_number: '+1234567890',
            enrollment_number: 'STU2024001',
            date_of_birth: new Date('2000-05-15'),
            address: '123 Main St, City, State',
            createdAt: new Date('2023-11-01T10:00:00.000Z'),
            updatedAt: new Date('2023-11-01T10:00:00.000Z'),
        } as StudentEntity;

        return { ...defaultStudent, ...overrides };
    }

    static createMockSubmissionDTO(overrides?: Partial<CreateAssignmentSubmissionDto>): CreateAssignmentSubmissionDto {
        const defaultDTO: CreateAssignmentSubmissionDto = {
            assignment_id: 'assignment-123',
            student_id: 'student-123',
            submission_files: [
                {
                    filename: 'project_report.pdf',
                    url: 'https://storage.example.com/files/project_report.pdf',
                    size: 2048576,
                    type: 'application/pdf'
                }
            ],
            submitted_at: new Date('2024-01-14T18:30:00.000Z'),
            comment: 'This is my assignment submission with all required components.',
        };

        return { ...defaultDTO, ...overrides };
    }

    static createMockSubmissionFile(overrides?: Partial<SubmissionFileDto>): SubmissionFileDto {
        const defaultFile: SubmissionFileDto = {
            filename: 'document.pdf',
            url: 'https://storage.example.com/files/document.pdf',
            size: 1024000,
            type: 'application/pdf',
        };

        return { ...defaultFile, ...overrides };
    }

    static createMockViewSubmission(overrides?: Partial<any>): any {
        const defaultView = {
            submissionId: 'submission-123',
            studentName: 'John Doe',
            submittedAt: new Date('2024-01-14T18:30:00.000Z'),
            fileUrl: [
                {
                    filename: 'project_report.pdf',
                    url: 'https://storage.example.com/files/project_report.pdf',
                    size: 2048576,
                    type: 'application/pdf'
                }
            ],
            comment: 'This is my assignment submission with all required components.',
            grade: '85/100',
            status: 'Graded',
        };

        return { ...defaultView, ...overrides };
    }

    static createSubmissionArray(count: number): AssignmentSubmissionEntity[] {
        return Array.from({ length: count }, (_, index) =>
            this.createMockSubmissionEntity({
                id: `submission-${index + 1}`,
                assignment_id: `assignment-${Math.floor(index / 3) + 1}`,
                student_id: `student-${index + 1}`,
                comment: `Submission comment ${index + 1}`,
                submitted_at: new Date(`2024-01-${String(index + 1).padStart(2, '0')}T18:30:00.000Z`),
            })
        );
    }

    static getFileTypeScenarios() {
        return {
            pdf: {
                filename: 'document.pdf',
                url: 'https://storage.example.com/document.pdf',
                size: 1024000,
                type: 'application/pdf',
                description: 'PDF document'
            },
            zip: {
                filename: 'project.zip',
                url: 'https://storage.example.com/project.zip',
                size: 5242880,
                type: 'application/zip',
                description: 'ZIP archive'
            },
            image: {
                filename: 'screenshot.png',
                url: 'https://storage.example.com/screenshot.png',
                size: 512000,
                type: 'image/png',
                description: 'PNG image'
            },
            text: {
                filename: 'readme.txt',
                url: 'https://storage.example.com/readme.txt',
                size: 2048,
                type: 'text/plain',
                description: 'Text file'
            },
            word: {
                filename: 'report.docx',
                url: 'https://storage.example.com/report.docx',
                size: 1536000,
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                description: 'Word document'
            }
        };
    }

    static getSubmissionStatusScenarios() {
        return {
            graded: {
                grade: '85/100',
                status: 'Graded',
                description: 'submission with passing grade'
            },
            failed: {
                grade: '40/100',
                status: 'Fail',
                description: 'submission with failing grade'
            },
            notGraded: {
                grade: null,
                status: 'Not-Submitted',
                description: 'submission without grade'
            },
            perfect: {
                grade: '100/100',
                status: 'Graded',
                description: 'submission with perfect grade'
            },
            borderline: {
                grade: '50/100',
                status: 'Graded',
                description: 'submission with borderline passing grade'
            }
        };
    }

    static getFileSizeScenarios() {
        return {
            tiny: {
                size: 1024, // 1KB
                description: 'very small file'
            },
            small: {
                size: 102400, // 100KB
                description: 'small file'
            },
            medium: {
                size: 1048576, // 1MB
                description: 'medium file'
            },
            large: {
                size: 10485760, // 10MB
                description: 'large file'
            },
            veryLarge: {
                size: 104857600, // 100MB
                description: 'very large file'
            }
        };
    }

    static getCommentScenarios() {
        return {
            empty: '',
            short: 'Done.',
            normal: 'This is my assignment submission. I have completed all requirements.',
            long: 'This is a comprehensive assignment submission that includes all the required components as specified in the assignment brief. I have thoroughly tested all functionality and ensured that the code meets the quality standards. The project demonstrates my understanding of the concepts covered in class and applies best practices in software development.',
            veryLong: 'This assignment submission represents weeks of dedicated work and careful attention to detail. '.repeat(50),
            withSpecialChars: 'Assignment completed! 🎉 Grade expectation: A+ ⭐ Features: ✅ Authentication ✅ Database ✅ Testing',
            multiline: `Assignment Submission Summary:

1. Core Requirements Completed:
   - User authentication system
   - Database integration
   - RESTful API endpoints
   - Frontend user interface

2. Additional Features:
   - Input validation
   - Error handling
   - Unit tests
   - Documentation

3. Testing Information:
   - All unit tests pass
   - Manual testing completed
   - Performance optimized

Please review and provide feedback.`,
            withCode: 'Main function: `function main() { console.log("Hello World"); }` - implements the core logic as requested.',
        };
    }

    static createBulkSubmissionData(assignmentIds: string[], studentIds: string[]) {
        const submissions: CreateAssignmentSubmissionDto[] = [];
        assignmentIds.forEach((assignmentId, aIndex) => {
            studentIds.forEach((studentId, sIndex) => {
                const submissionIndex = aIndex * studentIds.length + sIndex;
                submissions.push(this.createMockSubmissionDTO({
                    assignment_id: assignmentId,
                    student_id: studentId,
                    submitted_at: new Date(`2024-01-${String(submissionIndex + 1).padStart(2, '0')}T18:30:00.000Z`),
                    comment: `Submission ${submissionIndex + 1} by student ${sIndex + 1} for assignment ${aIndex + 1}`,
                }));
            });
        });
        return submissions;
    }

    static createSubmissionStatistics(submissions: AssignmentSubmissionEntity[]) {
        const total = submissions.length;
        const withFiles = submissions.filter(s => s.submission_files && s.submission_files.length > 0).length;
        const withComments = submissions.filter(s => s.comment && s.comment.trim().length > 0).length;
        const uniqueAssignments = new Set(submissions.map(s => s.assignment_id)).size;
        const uniqueStudents = new Set(submissions.map(s => s.student_id)).size;

        const fileSizes = submissions
            .filter(s => s.submission_files)
            .flatMap(s => s.submission_files)
            .map(f => f.size);

        const avgFileSize = fileSizes.length > 0
            ? fileSizes.reduce((sum, size) => sum + size, 0) / fileSizes.length
            : 0;

        return {
            total,
            withFiles,
            withComments,
            uniqueAssignments,
            uniqueStudents,
            averageFileSize: Math.round(avgFileSize),
            totalFileSize: fileSizes.reduce((sum, size) => sum + size, 0),
            submissionRate: uniqueStudents > 0 ? (total / uniqueStudents) * 100 : 0,
        };
    }

    static validateSubmissionConstraints(submission: Partial<AssignmentSubmissionEntity>): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (submission.assignment_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submission.assignment_id)) {
            errors.push('Assignment ID must be a valid UUID');
        }

        if (submission.student_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submission.student_id)) {
            errors.push('Student ID must be a valid UUID');
        }

        if (submission.submission_files) {
            submission.submission_files.forEach((file, index) => {
                if (!file.filename || file.filename.trim().length === 0) {
                    errors.push(`File ${index + 1}: Filename is required`);
                }
                if (!file.url || !this.isValidUrl(file.url)) {
                    errors.push(`File ${index + 1}: Valid URL is required`);
                }
                if (!file.size || file.size <= 0) {
                    errors.push(`File ${index + 1}: File size must be positive`);
                }
                if (file.size > 100 * 1024 * 1024) { // 100MB limit
                    errors.push(`File ${index + 1}: File size exceeds 100MB limit`);
                }
                if (!file.type || file.type.trim().length === 0) {
                    errors.push(`File ${index + 1}: MIME type is required`);
                }
            });
        }

        if (submission.submitted_at && submission.submitted_at > new Date()) {
            errors.push('Submission date cannot be in the future');
        }

        if (submission.comment && submission.comment.length > 2000) {
            errors.push('Comment cannot exceed 2000 characters');
        }

        return {
            valid: errors.length === 0,
            errors,
        };
    }

    private static isValidUrl(url: string): boolean {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    static createFileUploadScenarios() {
        return {
            single: [this.createMockSubmissionFile()],
            multiple: [
                this.createMockSubmissionFile({ filename: 'report.pdf', type: 'application/pdf' }),
                this.createMockSubmissionFile({ filename: 'code.zip', type: 'application/zip', size: 5242880 }),
                this.createMockSubmissionFile({ filename: 'demo.mp4', type: 'video/mp4', size: 15728640 }),
            ],
            mixed: [
                this.createMockSubmissionFile({ filename: 'document.pdf', type: 'application/pdf' }),
                this.createMockSubmissionFile({ filename: 'image.png', type: 'image/png', size: 512000 }),
                this.createMockSubmissionFile({ filename: 'data.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
            ],
            large: [
                this.createMockSubmissionFile({
                    filename: 'presentation.pptx',
                    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    size: 52428800 // 50MB
                })
            ]
        };
    }

    static createTimeBasedScenarios() {
        const now = new Date();
        return {
            justSubmitted: new Date(now.getTime() - 1000 * 60), // 1 minute ago
            recentSubmission: new Date(now.getTime() - 1000 * 60 * 60), // 1 hour ago
            dailySubmission: new Date(now.getTime() - 1000 * 60 * 60 * 24), // 1 day ago
            weeklySubmission: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
            oldSubmission: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 30), // 1 month ago
        };
    }

    static createResubmissionScenario() {
        return {
            originalSubmission: this.createMockSubmissionEntity({
                id: 'submission-original',
                submitted_at: new Date('2024-01-10T18:30:00.000Z'),
                comment: 'First attempt submission'
            }),
            resubmission: this.createMockSubmissionEntity({
                id: 'submission-resubmit',
                submitted_at: new Date('2024-01-12T20:15:00.000Z'),
                comment: 'Resubmission after feedback',
                submission_files: [
                    this.createMockSubmissionFile({
                        filename: 'improved_project.pdf',
                        url: 'https://storage.example.com/improved_project.pdf'
                    })
                ]
            })
        };
    }
}