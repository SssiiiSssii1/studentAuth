import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentSubmissionService } from '../services/assignment-submission.service';
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository';
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity';
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto';

describe('AssignmentSubmissionService', () => {
    let service: AssignmentSubmissionService;
    let repository: jest.Mocked<AssignmentSubmissionRepository>;

    const mockSubmissionEntity: AssignmentSubmissionEntity = {
        id: 'submission-123',
        assignment_id: 'assignment-123',
        student_id: 'student-123',
        assignment: {
            id: 'assignment-123',
            title: 'Final Project',
        } as any,
        student: {
            id: 'student-123',
            first_name: 'John',
            last_name: 'Doe',
        } as any,
        submission_files: [
            {
                filename: 'project.pdf',
                url: 'https://storage.example.com/project.pdf',
                size: 1024000,
                type: 'application/pdf'
            }
        ],
        submitted_at: new Date('2024-01-14T18:30:00Z'),
        comment: 'My final project submission',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockCreateSubmissionDto: CreateAssignmentSubmissionDto = {
        assignment_id: 'assignment-123',
        student_id: 'student-123',
        submission_files: [
            {
                filename: 'project.pdf',
                url: 'https://storage.example.com/project.pdf',
                size: 1024000,
                type: 'application/pdf'
            }
        ],
        submitted_at: new Date('2024-01-14T18:30:00Z'),
        comment: 'My final project submission',
    };

    const mockViewSubmission = {
        submissionId: 'submission-123',
        studentName: 'John Doe',
        submittedAt: new Date('2024-01-14T18:30:00Z'),
        fileUrl: [
            {
                filename: 'project.pdf',
                url: 'https://storage.example.com/project.pdf',
                size: 1024000,
                type: 'application/pdf'
            }
        ],
        comment: 'My final project submission',
        grade: '85/100',
        status: 'Graded',
    };

    beforeEach(async () => {
        const mockRepo = {
            createSubmission: jest.fn(),
            findAllSubmissions: jest.fn(),
            findSubmissionById: jest.fn(),
            findSubmissionsByAssignment: jest.fn(),
            findSubmissionsByStudent: jest.fn(),
            findSubmissionByAssignmentAndStudent: jest.fn(),
            viewSubmissionsByAssignment: jest.fn(),
            deleteSubmission: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentSubmissionService,
                {
                    provide: AssignmentSubmissionRepository,
                    useValue: mockRepo,
                },
            ],
        }).compile();

        service = module.get<AssignmentSubmissionService>(AssignmentSubmissionService);
        repository = module.get(AssignmentSubmissionRepository);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createSubmission', () => {
        it('should create submission successfully', async () => {
            repository.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await service.createSubmission(mockCreateSubmissionDto);

            expect(repository.createSubmission).toHaveBeenCalledWith(mockCreateSubmissionDto);
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Repository error');
            repository.createSubmission.mockRejectedValue(error);

            await expect(service.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(error);
            expect(repository.createSubmission).toHaveBeenCalledWith(mockCreateSubmissionDto);
        });

        it('should handle submission with minimal data', async () => {
            const minimalDto = {
                assignment_id: 'assignment-123',
                student_id: 'student-123',
                submitted_at: new Date(),
            } as CreateAssignmentSubmissionDto;
            const minimalEntity = { ...mockSubmissionEntity, submission_files: undefined, comment: undefined };
            repository.createSubmission.mockResolvedValue(minimalEntity);

            const result = await service.createSubmission(minimalDto);

            expect(repository.createSubmission).toHaveBeenCalledWith(minimalDto);
            expect(result).toEqual(minimalEntity);
        });

        it('should handle submission with multiple files', async () => {
            const dtoWithMultipleFiles = {
                ...mockCreateSubmissionDto,
                submission_files: [
                    {
                        filename: 'project.pdf',
                        url: 'https://storage.example.com/project.pdf',
                        size: 1024000,
                        type: 'application/pdf'
                    },
                    {
                        filename: 'code.zip',
                        url: 'https://storage.example.com/code.zip',
                        size: 2048000,
                        type: 'application/zip'
                    }
                ]
            };
            repository.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await service.createSubmission(dtoWithMultipleFiles);

            expect(repository.createSubmission).toHaveBeenCalledWith(dtoWithMultipleFiles);
            expect(result).toEqual(mockSubmissionEntity);
        });
    });

    describe('findAllSubmissions', () => {
        it('should return all submissions', async () => {
            const submissions = [mockSubmissionEntity];
            repository.findAllSubmissions.mockResolvedValue(submissions);

            const result = await service.findAllSubmissions();

            expect(repository.findAllSubmissions).toHaveBeenCalled();
            expect(result).toEqual(submissions);
        });

        it('should return empty array when no submissions exist', async () => {
            repository.findAllSubmissions.mockResolvedValue([]);

            const result = await service.findAllSubmissions();

            expect(result).toEqual([]);
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Database error');
            repository.findAllSubmissions.mockRejectedValue(error);

            await expect(service.findAllSubmissions()).rejects.toThrow(error);
        });
    });

    describe('findSubmissionById', () => {
        it('should return submission when found', async () => {
            repository.findSubmissionById.mockResolvedValue(mockSubmissionEntity);

            const result = await service.findSubmissionById('submission-123');

            expect(repository.findSubmissionById).toHaveBeenCalledWith('submission-123');
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when submission not found', async () => {
            repository.findSubmissionById.mockResolvedValue(null);

            const result = await service.findSubmissionById('non-existent-id');

            expect(repository.findSubmissionById).toHaveBeenCalledWith('non-existent-id');
            expect(result).toBeNull();
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Database error');
            repository.findSubmissionById.mockRejectedValue(error);

            await expect(service.findSubmissionById('submission-123')).rejects.toThrow(error);
        });
    });

    describe('findSubmissionsByAssignment', () => {
        it('should return submissions for assignment', async () => {
            const submissions = [mockSubmissionEntity];
            repository.findSubmissionsByAssignment.mockResolvedValue(submissions);

            const result = await service.findSubmissionsByAssignment('assignment-123');

            expect(repository.findSubmissionsByAssignment).toHaveBeenCalledWith('assignment-123');
            expect(result).toEqual(submissions);
        });

        it('should return empty array when no submissions for assignment', async () => {
            repository.findSubmissionsByAssignment.mockResolvedValue([]);

            const result = await service.findSubmissionsByAssignment('assignment-123');

            expect(result).toEqual([]);
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Database error');
            repository.findSubmissionsByAssignment.mockRejectedValue(error);

            await expect(service.findSubmissionsByAssignment('assignment-123')).rejects.toThrow(error);
        });
    });

    describe('findSubmissionsByStudent', () => {
        it('should return submissions for student', async () => {
            const submissions = [mockSubmissionEntity];
            repository.findSubmissionsByStudent.mockResolvedValue(submissions);

            const result = await service.findSubmissionsByStudent('student-123');

            expect(repository.findSubmissionsByStudent).toHaveBeenCalledWith('student-123');
            expect(result).toEqual(submissions);
        });

        it('should return empty array when no submissions for student', async () => {
            repository.findSubmissionsByStudent.mockResolvedValue([]);

            const result = await service.findSubmissionsByStudent('student-123');

            expect(result).toEqual([]);
        });

        it('should handle student with multiple submissions', async () => {
            const submission2 = { ...mockSubmissionEntity, id: 'submission-456', assignment_id: 'assignment-456' };
            const submissions = [mockSubmissionEntity, submission2];
            repository.findSubmissionsByStudent.mockResolvedValue(submissions);

            const result = await service.findSubmissionsByStudent('student-123');

            expect(result).toHaveLength(2);
            expect(result).toEqual(submissions);
        });
    });

    describe('findSubmissionByAssignmentAndStudent', () => {
        it('should return submission for specific assignment and student', async () => {
            repository.findSubmissionByAssignmentAndStudent.mockResolvedValue(mockSubmissionEntity);

            const result = await service.findSubmissionByAssignmentAndStudent('assignment-123', 'student-123');

            expect(repository.findSubmissionByAssignmentAndStudent).toHaveBeenCalledWith('assignment-123', 'student-123');
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when no submission found', async () => {
            repository.findSubmissionByAssignmentAndStudent.mockResolvedValue(null);

            const result = await service.findSubmissionByAssignmentAndStudent('assignment-123', 'student-123');

            expect(result).toBeNull();
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Database error');
            repository.findSubmissionByAssignmentAndStudent.mockRejectedValue(error);

            await expect(service.findSubmissionByAssignmentAndStudent('assignment-123', 'student-123')).rejects.toThrow(error);
        });
    });

    describe('checkIfStudentSubmittedAssignment', () => {
        it('should return true when student submitted assignment', async () => {
            repository.findSubmissionByAssignmentAndStudent.mockResolvedValue(mockSubmissionEntity);

            const result = await service.checkIfStudentSubmittedAssignment('assignment-123', 'student-123');

            expect(repository.findSubmissionByAssignmentAndStudent).toHaveBeenCalledWith('assignment-123', 'student-123');
            expect(result).toBe(true);
        });

        it('should return false when student did not submit assignment', async () => {
            repository.findSubmissionByAssignmentAndStudent.mockResolvedValue(null);

            const result = await service.checkIfStudentSubmittedAssignment('assignment-123', 'student-123');

            expect(repository.findSubmissionByAssignmentAndStudent).toHaveBeenCalledWith('assignment-123', 'student-123');
            expect(result).toBe(false);
        });

        it('should handle repository errors gracefully', async () => {
            const error = new Error('Database error');
            repository.findSubmissionByAssignmentAndStudent.mockRejectedValue(error);

            await expect(service.checkIfStudentSubmittedAssignment('assignment-123', 'student-123')).rejects.toThrow(error);
        });
    });

    describe('viewSubmissionsByAssignment', () => {
        it('should return formatted submissions with grade status', async () => {
            const viewSubmissions = [mockViewSubmission];
            repository.viewSubmissionsByAssignment.mockResolvedValue(viewSubmissions);

            const result = await service.viewSubmissionsByAssignment('assignment-123');

            expect(repository.viewSubmissionsByAssignment).toHaveBeenCalledWith('assignment-123');
            expect(result).toEqual(viewSubmissions);
        });

        it('should return empty array when no submissions for assignment', async () => {
            repository.viewSubmissionsByAssignment.mockResolvedValue([]);

            const result = await service.viewSubmissionsByAssignment('assignment-123');

            expect(result).toEqual([]);
        });

        it('should handle multiple submissions with different statuses', async () => {
            const viewSubmission2 = {
                ...mockViewSubmission,
                submissionId: 'submission-456',
                studentName: 'Jane Smith',
                grade: null,
                status: 'Not-Submitted'
            };
            const viewSubmissions = [mockViewSubmission, viewSubmission2];
            repository.viewSubmissionsByAssignment.mockResolvedValue(viewSubmissions);

            const result = await service.viewSubmissionsByAssignment('assignment-123');

            expect(result).toHaveLength(2);
            expect(result[0].status).toBe('Graded');
            expect(result[1].status).toBe('Not-Submitted');
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Database error');
            repository.viewSubmissionsByAssignment.mockRejectedValue(error);

            await expect(service.viewSubmissionsByAssignment('assignment-123')).rejects.toThrow(error);
        });
    });

    describe('deleteSubmission', () => {
        it('should delete submission successfully', async () => {
            repository.deleteSubmission.mockResolvedValue(undefined);

            await service.deleteSubmission('submission-123');

            expect(repository.deleteSubmission).toHaveBeenCalledWith('submission-123');
        });

        it('should propagate repository errors', async () => {
            const error = new Error('Cannot delete graded submission');
            repository.deleteSubmission.mockRejectedValue(error);

            await expect(service.deleteSubmission('submission-123')).rejects.toThrow(error);
            expect(repository.deleteSubmission).toHaveBeenCalledWith('submission-123');
        });
    });

    describe('Integration Tests', () => {
        it('should handle complete submission lifecycle', async () => {
            // Create submission
            repository.createSubmission.mockResolvedValue(mockSubmissionEntity);
            const created = await service.createSubmission(mockCreateSubmissionDto);
            expect(created.id).toBe('submission-123');

            // Check if submitted
            repository.findSubmissionByAssignmentAndStudent.mockResolvedValue(mockSubmissionEntity);
            const hasSubmitted = await service.checkIfStudentSubmittedAssignment('assignment-123', 'student-123');
            expect(hasSubmitted).toBe(true);

            // Find submission
            repository.findSubmissionById.mockResolvedValue(mockSubmissionEntity);
            const found = await service.findSubmissionById('submission-123');
            expect(found).toEqual(mockSubmissionEntity);

            // View submissions
            repository.viewSubmissionsByAssignment.mockResolvedValue([mockViewSubmission]);
            const viewed = await service.viewSubmissionsByAssignment('assignment-123');
            expect(viewed).toHaveLength(1);
        });

        it('should handle multiple submissions workflow', async () => {
            const submissions = [
                { ...mockSubmissionEntity, id: 'submission-1', student_id: 'student-1' },
                { ...mockSubmissionEntity, id: 'submission-2', student_id: 'student-2' },
                { ...mockSubmissionEntity, id: 'submission-3', student_id: 'student-3' },
            ];

            repository.findSubmissionsByAssignment.mockResolvedValue(submissions);
            const result = await service.findSubmissionsByAssignment('assignment-123');

            expect(result).toHaveLength(3);
            expect(result.map(s => s.id)).toEqual(['submission-1', 'submission-2', 'submission-3']);
        });

        it('should handle student with no submissions', async () => {
            repository.findSubmissionsByStudent.mockResolvedValue([]);
            repository.checkIfStudentSubmittedAssignment = jest.fn().mockResolvedValue(false);

            const submissions = await service.findSubmissionsByStudent('student-456');
            const hasSubmitted = await service.checkIfStudentSubmittedAssignment('assignment-123', 'student-456');

            expect(submissions).toEqual([]);
            expect(hasSubmitted).toBe(false);
        });
    });

    describe('Edge Cases', () => {
        it('should handle submission with very large files', async () => {
            const largeFileDto = {
                ...mockCreateSubmissionDto,
                submission_files: [{
                    filename: 'large_project.zip',
                    url: 'https://storage.example.com/large_project.zip',
                    size: 104857600, // 100MB
                    type: 'application/zip'
                }]
            };
            repository.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await service.createSubmission(largeFileDto);

            expect(repository.createSubmission).toHaveBeenCalledWith(largeFileDto);
            expect(result).toBeDefined();
        });

        it('should handle submission with no files', async () => {
            const noFileDto = {
                ...mockCreateSubmissionDto,
                submission_files: undefined
            };
            const noFileEntity = { ...mockSubmissionEntity, submission_files: undefined };
            repository.createSubmission.mockResolvedValue(noFileEntity);

            const result = await service.createSubmission(noFileDto);

            expect(result.submission_files).toBeUndefined();
        });

        it('should handle empty comment', async () => {
            const emptyCommentDto = {
                ...mockCreateSubmissionDto,
                comment: ''
            };
            repository.createSubmission.mockResolvedValue({ ...mockSubmissionEntity, comment: '' });

            const result = await service.createSubmission(emptyCommentDto);

            expect(result.comment).toBe('');
        });

        it('should handle very long comment', async () => {
            const longComment = 'This is a very long comment that contains detailed information about the assignment submission. '.repeat(20);
            const longCommentDto = {
                ...mockCreateSubmissionDto,
                comment: longComment
            };
            repository.createSubmission.mockResolvedValue({ ...mockSubmissionEntity, comment: longComment });

            const result = await service.createSubmission(longCommentDto);

            expect(result.comment).toBe(longComment);
        });
    });

    describe('Error Handling', () => {
        it('should handle network timeouts gracefully', async () => {
            const timeoutError = new Error('Connection timeout');
            repository.createSubmission.mockRejectedValue(timeoutError);

            await expect(service.createSubmission(mockCreateSubmissionDto)).rejects.toThrow('Connection timeout');
        });

        it('should handle validation errors from repository', async () => {
            const validationError = new Error('Invalid file format');
            repository.createSubmission.mockRejectedValue(validationError);

            await expect(service.createSubmission(mockCreateSubmissionDto)).rejects.toThrow('Invalid file format');
        });

        it('should handle concurrent access scenarios', async () => {
            const concurrencyError = new Error('Concurrent modification detected');
            repository.deleteSubmission.mockRejectedValue(concurrencyError);

            await expect(service.deleteSubmission('submission-123')).rejects.toThrow('Concurrent modification detected');
        });
    });
});