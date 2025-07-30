import { Test, TestingModule } from '@nestjs/testing';
import { GradesController } from '../Controllers/grades.contoller';
import { GradesService } from '../Services/grades.service';
import { GradesDTO } from '../DTOs/grades.dto';
import { UpdateGradeDTO } from '../DTOs/updateGrade.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('GradesController', () => {
    let controller: GradesController;
    let service: GradesService;

    const mockGrade = {
        id: 'grade-123',
        gradePercentage: 85.5,
        feedback: 'Excellent work! Well-structured code.',
        gradedById: 'instructor-123',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
        status: 'completed',
        gradeAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockCreateGradeDto: GradesDTO = {
        gradePercentage: 85.5,
        feedback: 'Excellent work! Well-structured code.',
        gradedById: 'instructor-123',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
    };

    const mockUpdateGradeDto: UpdateGradeDTO = {
        gradePercentage: 92.0,
        feedback: 'Outstanding work with improved implementation!',
    };

    const mockGradesService = {
        createGrade: jest.fn(),
        updateGrade: jest.fn(),
        updateFeedback: jest.fn(),
        getGrade: jest.fn(),
        getFeedback: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [GradesController],
            providers: [
                {
                    provide: GradesService,
                    useValue: mockGradesService,
                },
            ],
        }).compile();

        controller = module.get<GradesController>(GradesController);
        service = module.get<GradesService>(GradesService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createGrade', () => {
        it('should create grade successfully', async () => {
            mockGradesService.createGrade.mockResolvedValue(mockGrade);

            const result = await controller.createGrade(mockCreateGradeDto);

            expect(service.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
            expect(result).toEqual({
                message: 'Grade created successfully',
                data: {
                    id: mockGrade.id,
                    gradePercentage: mockGrade.gradePercentage,
                    feedback: mockGrade.feedback,
                },
            });
        });

        it('should handle BadRequestException from service', async () => {
            mockGradesService.createGrade.mockRejectedValue(
                new BadRequestException('Invalid grade data')
            );

            await expect(controller.createGrade(mockCreateGradeDto)).rejects.toThrow(
                BadRequestException
            );
            expect(service.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
        });

        it('should handle NotFoundException from service', async () => {
            mockGradesService.createGrade.mockRejectedValue(
                new NotFoundException('Assignment not found')
            );

            await expect(controller.createGrade(mockCreateGradeDto)).rejects.toThrow(
                NotFoundException
            );
            expect(service.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Database connection failed');
            mockGradesService.createGrade.mockRejectedValue(error);

            await expect(controller.createGrade(mockCreateGradeDto)).rejects.toThrow(Error);
            expect(service.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
        });
    });

    describe('updateGrade', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should update grade successfully', async () => {
            const updatedGrade = { ...mockGrade, ...mockUpdateGradeDto };
            mockGradesService.updateGrade.mockResolvedValue(updatedGrade);

            const result = await controller.updateGrade(studentId, assignmentId, mockUpdateGradeDto);

            expect(service.updateGrade).toHaveBeenCalledWith(studentId, assignmentId, mockUpdateGradeDto);
            expect(result).toEqual({
                message: 'Grade updated successfully',
                data: {
                    id: updatedGrade.id,
                    gradePercentage: updatedGrade.gradePercentage,
                },
            });
        });

        it('should handle NotFoundException from service', async () => {
            mockGradesService.updateGrade.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(controller.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                NotFoundException
            );
            expect(service.updateGrade).toHaveBeenCalledWith(studentId, assignmentId, mockUpdateGradeDto);
        });

        it('should handle BadRequestException from service', async () => {
            mockGradesService.updateGrade.mockRejectedValue(
                new BadRequestException('Invalid update data')
            );

            await expect(controller.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                BadRequestException
            );
            expect(service.updateGrade).toHaveBeenCalledWith(studentId, assignmentId, mockUpdateGradeDto);
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Update failed');
            mockGradesService.updateGrade.mockRejectedValue(error);

            await expect(controller.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                Error
            );
            expect(service.updateGrade).toHaveBeenCalledWith(studentId, assignmentId, mockUpdateGradeDto);
        });
    });

    describe('updateFeedback', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';
        const feedback = 'Updated feedback message';

        it('should update feedback successfully', async () => {
            const updatedGrade = { ...mockGrade, feedback };
            mockGradesService.updateFeedback.mockResolvedValue(updatedGrade);

            const result = await controller.updateFeedback(studentId, assignmentId, feedback);

            expect(service.updateFeedback).toHaveBeenCalledWith(studentId, assignmentId, feedback);
            expect(result).toEqual({
                message: 'Feedback updated successfully',
                data: {
                    id: updatedGrade.id,
                    feedback: updatedGrade.feedback,
                },
            });
        });

        it('should handle NotFoundException from service', async () => {
            mockGradesService.updateFeedback.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(controller.updateFeedback(studentId, assignmentId, feedback)).rejects.toThrow(
                NotFoundException
            );
            expect(service.updateFeedback).toHaveBeenCalledWith(studentId, assignmentId, feedback);
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Update failed');
            mockGradesService.updateFeedback.mockRejectedValue(error);

            await expect(controller.updateFeedback(studentId, assignmentId, feedback)).rejects.toThrow(
                Error
            );
            expect(service.updateFeedback).toHaveBeenCalledWith(studentId, assignmentId, feedback);
        });
    });

    describe('getGrade', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should return grade successfully', async () => {
            const gradePercentage = 85.5;
            mockGradesService.getGrade.mockResolvedValue(gradePercentage);

            const result = await controller.getGrade(studentId, assignmentId);

            expect(service.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
            expect(result).toEqual({
                message: 'Grade retrieved successfully',
                data: gradePercentage,
            });
        });

        it('should throw NotFoundException when grade not found', async () => {
            mockGradesService.getGrade.mockResolvedValue(undefined);

            await expect(controller.getGrade(studentId, assignmentId)).rejects.toThrow(
                NotFoundException
            );
            expect(service.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Database error');
            mockGradesService.getGrade.mockRejectedValue(error);

            await expect(controller.getGrade(studentId, assignmentId)).rejects.toThrow(Error);
            expect(service.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
        });
    });

    describe('getFeedback', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should return feedback successfully', async () => {
            const feedback = 'Excellent work on the assignment!';
            mockGradesService.getFeedback.mockResolvedValue(feedback);

            const result = await controller.getFeedback(studentId, assignmentId);

            expect(service.getFeedback).toHaveBeenCalledWith(studentId, assignmentId);
            expect(result).toEqual({
                message: 'Feedback retrieved successfully',
                data: feedback,
            });
        });

        it('should throw NotFoundException when feedback not found', async () => {
            mockGradesService.getFeedback.mockResolvedValue(undefined);

            await expect(controller.getFeedback(studentId, assignmentId)).rejects.toThrow(
                NotFoundException
            );
            expect(service.getFeedback).toHaveBeenCalledWith(studentId, assignmentId);
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Database error');
            mockGradesService.getFeedback.mockRejectedValue(error);

            await expect(controller.getFeedback(studentId, assignmentId)).rejects.toThrow(Error);
            expect(service.getFeedback).toHaveBeenCalledWith(studentId, assignmentId);
        });
    });

    describe('Response Format Validation', () => {
        it('should return correct response format for createGrade', async () => {
            mockGradesService.createGrade.mockResolvedValue(mockGrade);

            const result = await controller.createGrade(mockCreateGradeDto);

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toHaveProperty('id');
            expect(result.data).toHaveProperty('gradePercentage');
            expect(result.data).toHaveProperty('feedback');
        });

        it('should return correct response format for updateGrade', async () => {
            const updatedGrade = { ...mockGrade, gradePercentage: 92.0 };
            mockGradesService.updateGrade.mockResolvedValue(updatedGrade);

            const result = await controller.updateGrade('student-123', 'assignment-123', mockUpdateGradeDto);

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toHaveProperty('id');
            expect(result.data).toHaveProperty('gradePercentage');
        });

        it('should return correct response format for updateFeedback', async () => {
            const updatedGrade = { ...mockGrade, feedback: 'Updated feedback' };
            mockGradesService.updateFeedback.mockResolvedValue(updatedGrade);

            const result = await controller.updateFeedback('student-123', 'assignment-123', 'Updated feedback');

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(result.data).toHaveProperty('id');
            expect(result.data).toHaveProperty('feedback');
        });

        it('should return correct response format for getGrade', async () => {
            mockGradesService.getGrade.mockResolvedValue(85.5);

            const result = await controller.getGrade('student-123', 'assignment-123');

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(typeof result.data).toBe('number');
        });

        it('should return correct response format for getFeedback', async () => {
            mockGradesService.getFeedback.mockResolvedValue('Excellent work!');

            const result = await controller.getFeedback('student-123', 'assignment-123');

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('data');
            expect(typeof result.message).toBe('string');
            expect(typeof result.data).toBe('string');
        });
    });

    describe('Edge Cases', () => {
        it('should handle grade with minimal data', async () => {
            const minimalDto = {
                gradePercentage: 75.0,
                gradedById: 'instructor-123',
                assignmentId: 'assignment-123',
                studentId: 'student-123',
            };
            const minimalGrade = { ...mockGrade, ...minimalDto };
            mockGradesService.createGrade.mockResolvedValue(minimalGrade);

            const result = await controller.createGrade(minimalDto as GradesDTO);

            expect(result.data.gradePercentage).toBe(75.0);
        });

        it('should handle grade with maximum percentage', async () => {
            const maxGradeDto = { ...mockCreateGradeDto, gradePercentage: 100.0 };
            const maxGrade = { ...mockGrade, gradePercentage: 100.0 };
            mockGradesService.createGrade.mockResolvedValue(maxGrade);

            const result = await controller.createGrade(maxGradeDto);

            expect(result.data.gradePercentage).toBe(100.0);
        });

        it('should handle grade with zero percentage', async () => {
            const zeroGradeDto = { ...mockCreateGradeDto, gradePercentage: 0.0 };
            const zeroGrade = { ...mockGrade, gradePercentage: 0.0 };
            mockGradesService.createGrade.mockResolvedValue(zeroGrade);

            const result = await controller.createGrade(zeroGradeDto);

            expect(result.data.gradePercentage).toBe(0.0);
        });

        it('should handle long feedback text', async () => {
            const longFeedback = 'This is a very long feedback message that contains detailed comments about the student\'s work, including strengths, areas for improvement, and specific recommendations for future assignments. The feedback should be comprehensive and helpful.';
            const longFeedbackDto = { ...mockCreateGradeDto, feedback: longFeedback };
            const longFeedbackGrade = { ...mockGrade, feedback: longFeedback };
            mockGradesService.createGrade.mockResolvedValue(longFeedbackGrade);

            const result = await controller.createGrade(longFeedbackDto);

            expect(result.data.feedback).toBe(longFeedback);
        });

        it('should handle empty feedback', async () => {
            const emptyFeedbackDto = { ...mockCreateGradeDto, feedback: '' };
            const emptyFeedbackGrade = { ...mockGrade, feedback: '' };
            mockGradesService.createGrade.mockResolvedValue(emptyFeedbackGrade);

            const result = await controller.createGrade(emptyFeedbackDto);

            expect(result.data.feedback).toBe('');
        });
    });

    describe('Error Handling', () => {
        it('should handle BadRequestException from service', async () => {
            mockGradesService.createGrade.mockRejectedValue(
                new BadRequestException('Invalid data')
            );

            await expect(controller.createGrade(mockCreateGradeDto)).rejects.toThrow(
                BadRequestException
            );
        });

        it('should handle NotFoundException from service', async () => {
            mockGradesService.updateGrade.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(controller.updateGrade('invalid-id', 'invalid-id', mockUpdateGradeDto)).rejects.toThrow(
                NotFoundException
            );
        });

        it('should handle generic errors from service', async () => {
            const error = new Error('Unexpected error');
            mockGradesService.getGrade.mockRejectedValue(error);

            await expect(controller.getGrade('student-123', 'assignment-123')).rejects.toThrow(Error);
        });
    });

    describe('Integration Tests', () => {
        it('should handle complete grade lifecycle', async () => {
            // Create
            mockGradesService.createGrade.mockResolvedValue(mockGrade);
            const createResult = await controller.createGrade(mockCreateGradeDto);
            expect(createResult.data.id).toBe(mockGrade.id);

            // Update
            const updatedGrade = { ...mockGrade, gradePercentage: 92.0 };
            mockGradesService.updateGrade.mockResolvedValue(updatedGrade);
            const updateResult = await controller.updateGrade('student-123', 'assignment-123', mockUpdateGradeDto);
            expect(updateResult.data.gradePercentage).toBe(92.0);

            // Get Grade
            mockGradesService.getGrade.mockResolvedValue(92.0);
            const getGradeResult = await controller.getGrade('student-123', 'assignment-123');
            expect(getGradeResult.data).toBe(92.0);

            // Get Feedback
            mockGradesService.getFeedback.mockResolvedValue('Excellent work!');
            const getFeedbackResult = await controller.getFeedback('student-123', 'assignment-123');
            expect(getFeedbackResult.data).toBe('Excellent work!');
        });

        it('should handle multiple grades workflow', async () => {
            const grades = [
                { ...mockGrade, id: 'grade-1', gradePercentage: 85.5 },
                { ...mockGrade, id: 'grade-2', gradePercentage: 92.0 },
                { ...mockGrade, id: 'grade-3', gradePercentage: 78.5 },
            ];

            // Create multiple grades
            for (const grade of grades) {
                mockGradesService.createGrade.mockResolvedValue(grade);
                const result = await controller.createGrade({
                    ...mockCreateGradeDto,
                    gradePercentage: grade.gradePercentage,
                });
                expect(result.data.gradePercentage).toBe(grade.gradePercentage);
            }
        });
    });
}); 