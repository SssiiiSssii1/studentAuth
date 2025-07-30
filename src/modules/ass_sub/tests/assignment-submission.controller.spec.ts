import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AssignmentSubmissionController } from '../controllers/assignment-submission.controller';
import { AssignmentSubmissionService } from '../services/assignment-submission.service';
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto';
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity';

describe('AssignmentSubmissionController', () => {
    let controller: AssignmentSubmissionController;
    let service: jest.Mocked<AssignmentSubmissionService>;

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
        const mockService = {
            createSubmission: jest.fn(),
            findAllSubmissions: jest.fn(),
            findSubmissionById: jest.fn(),
            findSubmissionsByAssignment: jest.fn(),
            findSubmissionsByStudent: jest.fn(),
            findSubmissionByAssignmentAndStudent: jest.fn(),
            checkIfStudentSubmittedAssignment: jest.fn(),
            viewSubmissionsByAssignment: jest.fn(),
            deleteSubmission: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AssignmentSubmissionController],
            providers: [
                {
                    provide: AssignmentSubmissionService,
                    useValue: mockService,
                },
            ],
        }).compile();

        controller = module.get<AssignmentSubmissionController>(AssignmentSubmissionController);
        service = module.get(AssignmentSubmissionService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('submitAssignment', () => {
        it('should submit assignment successfully', async () => {
            service.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.submitAssignment(mockCreateSubmissionDto);

            expect(service.createSubmission).toHaveBeenCalledWith(mockCreateSubmissionDto);
            expect(result).toEqual({
                message: 'Assignment submitted successfully',
                data: { id: mockSubmissionEntity.id }
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.createSubmission.mockRejectedValue(error);

            await expect(controller.submitAssignment(mockCreateSubmissionDto)).rejects.toThrow(error);
            expect(service.createSubmission).toHaveBeenCalledWith(mockCreateSubmissionDto);
        });

        it('should handle submission with minimal data', async () => {
            const minimalDto = {
                assignment_id: 'assignment-123',
                student_id: 'student-123',
                submitted_at: new Date(),
            } as CreateAssignmentSubmissionDto;
            const minimalEntity = { ...mockSubmissionEntity, submission_files: undefined, comment: undefined };
            service.createSubmission.mockResolvedValue(minimalEntity);

            const result = await controller.submitAssignment(minimalDto);

            expect(result).toEqual({
                message: 'Assignment submitted successfully',
                data: { id: minimalEntity.id }
            });
        });

        it('should handle submission with multiple files', async () => {
            const multipleFilesDto = {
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
            service.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.submitAssignment(multipleFilesDto);

            expect(service.createSubmission).toHaveBeenCalledWith(multipleFilesDto);
            expect(result.data.id).toBe(mockSubmissionEntity.id);
        });
    });

    describe('getAllSubmissions', () => {
        it('should return all submissions with success message', async () => {
            const submissions = [mockSubmissionEntity];
            service.findAllSubmissions.mockResolvedValue(submissions);

            const result = await controller.getAllSubmissions();

            expect(service.findAllSubmissions).toHaveBeenCalled();
            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: submissions
            });
        });

        it('should return empty array when no submissions exist', async () => {
            service.findAllSubmissions.mockResolvedValue([]);

            const result = await controller.getAllSubmissions();

            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: []
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.findAllSubmissions.mockRejectedValue(error);

            await expect(controller.getAllSubmissions()).rejects.toThrow(error);
        });
    });

    describe('getSubmissionById', () => {
        it('should return submission when found', async () => {
            service.findSubmissionById.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.getSubmissionById('submission-123');

            expect(service.findSubmissionById).toHaveBeenCalledWith('submission-123');
            expect(result).toEqual({
                message: 'Submission fetched successfully',
                data: mockSubmissionEntity
            });
        });

        it('should throw NotFoundException when submission not found', async () => {
            service.findSubmissionById.mockResolvedValue(null);

            await expect(controller.getSubmissionById('non-existent-id')).rejects.toThrow(
                new NotFoundException('Submission not found')
            );
            expect(service.findSubmissionById).toHaveBeenCalledWith('non-existent-id');
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.findSubmissionById.mockRejectedValue(error);

            await expect(controller.getSubmissionById('submission-123')).rejects.toThrow(error);
        });
    });

    describe('getSubmissionsByStudent', () => {
        it('should return submissions for student', async () => {
            const submissions = [mockSubmissionEntity];
            service.findSubmissionsByStudent.mockResolvedValue(submissions);

            const result = await controller.getSubmissionsByStudent('student-123');

            expect(service.findSubmissionsByStudent).toHaveBeenCalledWith('student-123');
            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: submissions
            });
        });

        it('should return empty array when student has no submissions', async () => {
            service.findSubmissionsByStudent.mockResolvedValue([]);

            const result = await controller.getSubmissionsByStudent('student-123');

            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: []
            });
        });

        it('should handle student with multiple submissions', async () => {
            const submission2 = { ...mockSubmissionEntity, id: 'submission-456', assignment_id: 'assignment-456' };
            const submissions = [mockSubmissionEntity, submission2];
            service.findSubmissionsByStudent.mockResolvedValue(submissions);

            const result = await controller.getSubmissionsByStudent('student-123');

            expect(result.data).toHaveLength(2);
            expect(result.data).toEqual(submissions);
        });
    });

    describe('getSubmissionByAssignmentAndStudent', () => {
        it('should return submission for specific assignment and student', async () => {
            service.findSubmissionByAssignmentAndStudent.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.getSubmissionByAssignmentAndStudent('assignment-123', 'student-123');

            expect(service.findSubmissionByAssignmentAndStudent).toHaveBeenCalledWith('assignment-123', 'student-123');
            expect(result).toEqual({
                message: 'Submission fetched successfully',
                data: mockSubmissionEntity
            });
        });

        it('should throw NotFoundException when submission not found', async () => {
            service.findSubmissionByAssignmentAndStudent.mockResolvedValue(null);

            await expect(controller.getSubmissionByAssignmentAndStudent('assignment-123', 'student-123')).rejects.toThrow(
                new NotFoundException('Submission not found for this assignment and student')
            );
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.findSubmissionByAssignmentAndStudent.mockRejectedValue(error);

            await expect(controller.getSubmissionByAssignmentAndStudent('assignment-123', 'student-123')).rejects.toThrow(error);
        });
    });

    describe('checkStudentSubmission', () => {
        it('should return true when student submitted assignment', async () => {
            service.checkIfStudentSubmittedAssignment.mockResolvedValue(true);

            const result = await controller.checkStudentSubmission('assignment-123', 'student-123');

            expect(service.checkIfStudentSubmittedAssignment).toHaveBeenCalledWith('assignment-123', 'student-123');
            expect(result).toEqual({
                message: 'Submission status checked successfully',
                data: {
                    hasSubmitted: true,
                    assignmentId: 'assignment-123',
                    studentId: 'student-123'
                }
            });
        });

        it('should return false when student did not submit assignment', async () => {
            service.checkIfStudentSubmittedAssignment.mockResolvedValue(false);

            const result = await controller.checkStudentSubmission('assignment-123', 'student-123');

            expect(result).toEqual({
                message: 'Submission status checked successfully',
                data: {
                    hasSubmitted: false,
                    assignmentId: 'assignment-123',
                    studentId: 'student-123'
                }
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.checkIfStudentSubmittedAssignment.mockRejectedValue(error);

            await expect(controller.checkStudentSubmission('assignment-123', 'student-123')).rejects.toThrow(error);
        });
    });

    describe('viewSubmissionsByAssignment', () => {
        it('should return formatted submissions with grade status', async () => {
            const viewSubmissions = [mockViewSubmission];
            service.viewSubmissionsByAssignment.mockResolvedValue(viewSubmissions);

            const result = await controller.viewSubmissionsByAssignment('assignment-123');

            expect(service.viewSubmissionsByAssignment).toHaveBeenCalledWith('assignment-123');
            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: viewSubmissions
            });
        });

        it('should return empty array when no submissions for assignment', async () => {
            service.viewSubmissionsByAssignment.mockResolvedValue([]);

            const result = await controller.viewSubmissionsByAssignment('assignment-123');

            expect(result).toEqual({
                message: 'Submissions fetched successfully',
                data: []
            });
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
            service.viewSubmissionsByAssignment.mockResolvedValue(viewSubmissions);

            const result = await controller.viewSubmissionsByAssignment('assignment-123');

            expect(result.data).toHaveLength(2);
            expect(result.data[0].status).toBe('Graded');
            expect(result.data[1].status).toBe('Not-Submitted');
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.viewSubmissionsByAssignment.mockRejectedValue(error);

            await expect(controller.viewSubmissionsByAssignment('assignment-123')).rejects.toThrow(error);
        });
    });

    describe('deleteSubmission', () => {
        it('should delete submission successfully', async () => {
            service.deleteSubmission.mockResolvedValue(undefined);

            const result = await controller.deleteSubmission('submission-123');

            expect(service.deleteSubmission).toHaveBeenCalledWith('submission-123');
            expect(result).toEqual({
                message: 'Submission deleted successfully'
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Cannot delete graded submission');
            service.deleteSubmission.mockRejectedValue(error);

            await expect(controller.deleteSubmission('submission-123')).rejects.toThrow(error);
            expect(service.deleteSubmission).toHaveBeenCalledWith('submission-123');
        });
    });

    describe('Response Format Validation', () => {
        it('should return correct response format for submitAssignment', async () => {
            service.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.submitAssignment(mockCreateSubmissionDto);

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toHaveProperty('id');
            expect(result.data.id).toBe(mockSubmissionEntity.id);
        });

        it('should return correct response format for getAllSubmissions', async () => {
            const submissions = [mockSubmissionEntity];
            service.findAllSubmissions.mockResolvedValue(submissions);

            const result = await controller.getAllSubmissions();

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(Array.isArray(result.data)).toBe(true);
        });

        it('should return correct response format for getSubmissionById', async () => {
            service.findSubmissionById.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.getSubmissionById('submission-123');

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toEqual(mockSubmissionEntity);
        });

        it('should return correct response format for checkStudentSubmission', async () => {
            service.checkIfStudentSubmittedAssignment.mockResolvedValue(true);

            const result = await controller.checkStudentSubmission('assignment-123', 'student-123');

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toHaveProperty('hasSubmitted');
            expect(result.data).toHaveProperty('assignmentId');
            expect(result.data).toHaveProperty('studentId');
            expect(typeof result.data.hasSubmitted).toBe('boolean');
        });

        it('should return correct response format for deleteSubmission', async () => {
            service.deleteSubmission.mockResolvedValue(undefined);

            const result = await controller.deleteSubmission('submission-123');

            expect(result).toHaveProperty('message');
            expect(typeof result.message).toBe('string');
            expect(result.message).toBe('Submission deleted successfully');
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
            service.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await controller.submitAssignment(largeFileDto);

            expect(service.createSubmission).toHaveBeenCalledWith(largeFileDto);
            expect(result.data.id).toBe(mockSubmissionEntity.id);
        });

        it('should handle submission with no files', async () => {
            const noFileDto = {
                ...mockCreateSubmissionDto,
                submission_files: undefined
            };
            const noFileEntity = { ...mockSubmissionEntity, submission_files: undefined };
            service.createSubmission.mockResolvedValue(noFileEntity);

            const result = await controller.submitAssignment(noFileDto);

            expect(result.data.id).toBe(noFileEntity.id);
        });

        it('should handle empty comment', async () => {
            const emptyCommentDto = {
                ...mockCreateSubmissionDto,
                comment: ''
            };
            service.createSubmission.mockResolvedValue({ ...mockSubmissionEntity, comment: '' });

            const result = await controller.submitAssignment(emptyCommentDto);

            expect(result.data.id).toBe(mockSubmissionEntity.id);
        });

        it('should handle very long comment', async () => {
            const longComment = 'This is a very long comment that contains detailed information about the assignment submission. '.repeat(20);
            const longCommentDto = {
                ...mockCreateSubmissionDto,
                comment: longComment
            };
            service.createSubmission.mockResolvedValue({ ...mockSubmissionEntity, comment: longComment });

            const result = await controller.submitAssignment(longCommentDto);

            expect(result.data.id).toBe(mockSubmissionEntity.id);
        });
    });

    describe('Integration Tests', () => {
        it('should handle complete submission workflow', async () => {
            // Submit assignment
            service.createSubmission.mockResolvedValue(mockSubmissionEntity);
            const submitResult = await controller.submitAssignment(mockCreateSubmissionDto);
            expect(submitResult.data.id).toBe('submission-123');

            // Check submission status
            service.checkIfStudentSubmittedAssignment.mockResolvedValue(true);
            const checkResult = await controller.checkStudentSubmission('assignment-123', 'student-123');
            expect(checkResult.data.hasSubmitted).toBe(true);

            // Get submission details
            service.findSubmissionById.mockResolvedValue(mockSubmissionEntity);
            const getResult = await controller.getSubmissionById('submission-123');
            expect(getResult.data).toEqual(mockSubmissionEntity);

            // View assignment submissions
            service.viewSubmissionsByAssignment.mockResolvedValue([mockViewSubmission]);
            const viewResult = await controller.viewSubmissionsByAssignment('assignment-123');
            expect(viewResult.data).toHaveLength(1);
        });

        it('should handle multiple students submission workflow', async () => {
            const submissions = [
                { ...mockSubmissionEntity, id: 'submission-1', student_id: 'student-1' },
                { ...mockSubmissionEntity, id: 'submission-2', student_id: 'student-2' },
                { ...mockSubmissionEntity, id: 'submission-3', student_id: 'student-3' },
            ];

            service.findAllSubmissions.mockResolvedValue(submissions);
            const result = await controller.getAllSubmissions();

            expect(result.data).toHaveLength(3);
            expect(result.data.map(s => s.id)).toEqual(['submission-1', 'submission-2', 'submission-3']);
        });

        it('should handle assignment with no submissions', async () => {
            service.viewSubmissionsByAssignment.mockResolvedValue([]);

            const result = await controller.viewSubmissionsByAssignment('assignment-456');

            expect(result.data).toEqual([]);
            expect(result.message).toBe('Submissions fetched successfully');
        });
    });

    describe('Error Handling', () => {
        it('should handle validation errors gracefully', async () => {
            const validationError = new Error('Invalid file format');
            service.createSubmission.mockRejectedValue(validationError);

            await expect(controller.submitAssignment(mockCreateSubmissionDto)).rejects.toThrow('Invalid file format');
        });

        it('should handle network timeouts gracefully', async () => {
            const timeoutError = new Error('Request timeout');
            service.findAllSubmissions.mockRejectedValue(timeoutError);

            await expect(controller.getAllSubmissions()).rejects.toThrow('Request timeout');
        });

        it('should handle concurrent access scenarios', async () => {
            const concurrencyError = new Error('Resource locked');
            service.deleteSubmission.mockRejectedValue(concurrencyError);

            await expect(controller.deleteSubmission('submission-123')).rejects.toThrow('Resource locked');
        });

        it('should handle malformed UUID parameters', async () => {
            const malformedError = new Error('Invalid UUID format');
            service.findSubmissionById.mockRejectedValue(malformedError);

            await expect(controller.getSubmissionById('invalid-uuid')).rejects.toThrow('Invalid UUID format');
        });
    });
});