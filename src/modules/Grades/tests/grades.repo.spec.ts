import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { GradesRepo } from '../Repos/grades.repo';
import { GradesEntity } from '../Entities/grades.entity';
import { AssignmentSubmissionEntity } from '@src/modules/ass_sub/entities/assignment-submission.entity';
import { AssignmentEntity } from '@src/modules/Assignmnets/Entites/assignment.enitiy';
import { StudentEntity } from '@src/modules/students/entities/student.entity';
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity';
import { GradesDTO } from '../DTOs/grades.dto';
import { UpdateGradeDTO } from '../DTOs/updateGrade.dto';

describe('GradesRepo', () => {
    let repository: GradesRepo;
    let dataSource: jest.Mocked<DataSource>;
    let submissionRepo: jest.Mocked<Repository<AssignmentSubmissionEntity>>;
    let assignmentRepo: jest.Mocked<Repository<AssignmentEntity>>;

    const mockStudent: StudentEntity = {
        id: 'student-123',
        name: 'John Doe',
        email: 'john@example.com',
    } as StudentEntity;

    const mockInstructor: InstructorEntity = {
        id: 'instructor-123',
        name: 'Dr. Smith',
        email: 'smith@example.com',
    } as InstructorEntity;

    const mockAssignment: AssignmentEntity = {
        id: 'assignment-123',
        title: 'Final Project',
        requirements: 'Build a web application',
        createdBy: mockInstructor,
        createdById: 'instructor-123',
    } as AssignmentEntity;

    const mockSubmission: AssignmentSubmissionEntity = {
        id: 'submission-123',
        assignment: mockAssignment,
        student: mockStudent,
        assignmentId: 'assignment-123',
        studentId: 'student-123',
    } as AssignmentSubmissionEntity;

    const mockGradeEntity: GradesEntity = {
        id: 'grade-123',
        gradePercentage: 85,
        feedback: 'Excellent work!',
        status: 'graded',
        assignment: mockAssignment,
        student: mockStudent,
        gradedBy: mockInstructor,
        assignmentId: 'assignment-123',
        studentId: 'student-123',
        gradedById: 'instructor-123',
        gradeAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockCreateGradeDto: GradesDTO = {
        gradePercentage: 85,
        feedback: 'Excellent work!',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
        gradedById: 'instructor-123',
    };

    const mockUpdateGradeDto: UpdateGradeDTO = {
        gradePercentage: 92,
        feedback: 'Outstanding improvement!',
    };

    beforeEach(async () => {
        const mockEntityManager = {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        };

        submissionRepo = {
            findOne: jest.fn(),
        } as any;

        assignmentRepo = {
            findOne: jest.fn(),
        } as any;

        const mockDataSource = {
            createEntityManager: jest.fn().mockReturnValue(mockEntityManager),
            getRepository: jest.fn().mockImplementation((entity) => {
                if (entity === AssignmentSubmissionEntity) return submissionRepo;
                if (entity === AssignmentEntity) return assignmentRepo;
                return mockEntityManager;
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GradesRepo,
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        repository = module.get<GradesRepo>(GradesRepo);
        dataSource = module.get(DataSource);

        // Mock repository methods
        jest.spyOn(repository, 'findOne').mockImplementation(jest.fn());
        jest.spyOn(repository, 'create').mockImplementation(jest.fn());
        jest.spyOn(repository, 'save').mockImplementation(jest.fn());
        jest.spyOn(repository, 'update').mockImplementation(jest.fn());
    });

    afterEach(() => {
        jest.clearAllMocks();
        // Reset specific mock implementations
        (repository.findOne as jest.Mock).mockReset();
        (repository.create as jest.Mock).mockReset();
        (repository.save as jest.Mock).mockReset();
        (repository.update as jest.Mock).mockReset();
        submissionRepo.findOne.mockReset();
        assignmentRepo.findOne.mockReset();
    });

    it('should be defined', () => {
        expect(repository).toBeDefined();
    });

    describe('createGrade', () => {
        beforeEach(() => {
            submissionRepo.findOne.mockResolvedValue(mockSubmission);
            assignmentRepo.findOne.mockResolvedValue(mockAssignment);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(mockGradeEntity);
        });

        it('should create grade successfully with passing grade', async () => {
            const result = await repository.createGrade(mockCreateGradeDto);

            expect(submissionRepo.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
                relations: ['assignment', 'student'],
            });
            expect(assignmentRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'assignment-123' },
                relations: ['createdBy'],
            });
            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
            });
            expect(repository.create).toHaveBeenCalledWith({
                ...mockCreateGradeDto,
                status: 'graded',
                assignment: mockSubmission.assignment,
                student: mockSubmission.student,
                gradedBy: mockAssignment.createdBy,
            });
            expect(repository.save).toHaveBeenCalled();
            expect(result).toEqual(mockGradeEntity);
        });

        it('should create grade with fail status when grade percentage is below 50', async () => {
            const failingGradeDto = { ...mockCreateGradeDto, gradePercentage: 40 };
            const failingGradeEntity = { ...mockGradeEntity, gradePercentage: 40, status: 'fail' };
            (repository.create as jest.Mock).mockReturnValue(failingGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(failingGradeEntity);

            const result = await repository.createGrade(failingGradeDto);

            expect(repository.create).toHaveBeenCalledWith({
                ...failingGradeDto,
                status: 'fail',
                assignment: mockSubmission.assignment,
                student: mockSubmission.student,
                gradedBy: mockAssignment.createdBy,
            });
            expect(result.status).toBe('fail');
        });

        it('should throw NotFoundException when assignment not found', async () => {
            assignmentRepo.findOne.mockResolvedValue(null);

            await expect(repository.createGrade(mockCreateGradeDto)).rejects.toThrow(
                new NotFoundException('Assignment not found')
            );
        });

        it('should throw BadRequestException when submission not found', async () => {
            submissionRepo.findOne.mockResolvedValue(null);

            await expect(repository.createGrade(mockCreateGradeDto)).rejects.toThrow(
                new BadRequestException('Student has not submitted this assignment')
            );
        });

        it('should throw ConflictException when grade already exists', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockGradeEntity);

            await expect(repository.createGrade(mockCreateGradeDto)).rejects.toThrow(
                new ConflictException({ message: 'Grade already exists for this submission, use updateGrade to update it' })
            );
        });

        it('should handle boundary case with exactly 50% grade', async () => {
            const boundaryGradeDto = { ...mockCreateGradeDto, gradePercentage: 50 };
            const boundaryGradeEntity = { ...mockGradeEntity, gradePercentage: 50, status: 'graded' };
            (repository.create as jest.Mock).mockReturnValue(boundaryGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(boundaryGradeEntity);

            const result = await repository.createGrade(boundaryGradeDto);

            expect(repository.create).toHaveBeenCalledWith({
                ...boundaryGradeDto,
                status: 'graded',
                assignment: mockSubmission.assignment,
                student: mockSubmission.student,
                gradedBy: mockAssignment.createdBy,
            });
            expect(result.status).toBe('graded');
        });
    });

    describe('updateGrade', () => {
        it('should update grade successfully', async () => {
            const updatedGrade = { ...mockGradeEntity, ...mockUpdateGradeDto, status: 'graded' };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity) // First call for finding existing grade
                .mockResolvedValueOnce(updatedGrade); // Second call for return
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateGrade('assignment-123', 'student-123', mockUpdateGradeDto);

            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
                relations: ['gradedBy'],
            });
            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, {
                gradePercentage: 92,
                feedback: 'Outstanding improvement!',
                status: 'graded',
            });
            expect(result).toBeDefined();
        });

        it('should update grade with fail status when percentage is below 50', async () => {
            const failingUpdateDto = { ...mockUpdateGradeDto, gradePercentage: 30 };
            const updatedFailingGrade = { ...mockGradeEntity, gradePercentage: 30, feedback: 'Outstanding improvement!', status: 'fail' };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity)
                .mockResolvedValueOnce(updatedFailingGrade);
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateGrade('assignment-123', 'student-123', failingUpdateDto);

            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, {
                gradePercentage: 30,
                feedback: 'Outstanding improvement!',
                status: 'fail',
            });
            expect(result.status).toBe('fail');
        });

        it('should throw NotFoundException when grade not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            await expect(
                repository.updateGrade('non-existent-assignment', 'non-existent-student', mockUpdateGradeDto)
            ).rejects.toThrow(new NotFoundException({ message: 'Grade not found' }));
        });

        it('should handle partial update with only grade percentage', async () => {
            const partialUpdateDto = { gradePercentage: 88 };
            const updatedGrade = { ...mockGradeEntity, gradePercentage: 88 };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity)
                .mockResolvedValueOnce(updatedGrade);
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateGrade('assignment-123', 'student-123', partialUpdateDto);

            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, {
                gradePercentage: 88,
                feedback: undefined,
                status: 'graded',
            });
            expect(result).toBeDefined();
        });

        it('should handle boundary case with exactly 50% grade update', async () => {
            const boundaryUpdateDto = { gradePercentage: 50 };
            const updatedGrade = { ...mockGradeEntity, gradePercentage: 50, status: 'graded' };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity)
                .mockResolvedValueOnce(updatedGrade);
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateGrade('assignment-123', 'student-123', boundaryUpdateDto);

            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, {
                gradePercentage: 50,
                feedback: undefined,
                status: 'graded',
            });
            expect(result.status).toBe('graded');
        });
    });

    describe('updateFeedback', () => {
        const feedback = 'Updated feedback message';

        it('should update feedback successfully', async () => {
            const updatedGrade = { ...mockGradeEntity, feedback };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity) // First call for finding existing grade
                .mockResolvedValueOnce(updatedGrade); // Second call for return
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateFeedback('assignment-123', 'student-123', feedback);

            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
                relations: ['gradedBy'],
            });
            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, { feedback });
            expect(result.feedback).toBe(feedback);
        });

        it('should throw NotFoundException when grade not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            await expect(
                repository.updateFeedback('non-existent-assignment', 'non-existent-student', feedback)
            ).rejects.toThrow(new NotFoundException({ message: 'Grade not found' }));
        });

        it('should handle empty feedback string', async () => {
            const emptyFeedback = '';
            const gradeWithEmptyFeedback = { ...mockGradeEntity, feedback: emptyFeedback };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity)
                .mockResolvedValueOnce(gradeWithEmptyFeedback);
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateFeedback('assignment-123', 'student-123', emptyFeedback);

            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, { feedback: emptyFeedback });
            expect(result.feedback).toBe(emptyFeedback);
        });

        it('should handle very long feedback text', async () => {
            const longFeedback = 'This is a very long feedback message that contains detailed comments about the student\'s work, including strengths, areas for improvement, and specific recommendations for future assignments. The feedback should be comprehensive and helpful for the student\'s learning process.';
            const gradeWithLongFeedback = { ...mockGradeEntity, feedback: longFeedback };
            (repository.findOne as jest.Mock)
                .mockResolvedValueOnce(mockGradeEntity)
                .mockResolvedValueOnce(gradeWithLongFeedback);
            (repository.update as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.updateFeedback('assignment-123', 'student-123', longFeedback);

            expect(repository.update).toHaveBeenCalledWith(mockGradeEntity.id, { feedback: longFeedback });
            expect(result.feedback).toBe(longFeedback);
        });
    });

    describe('getGrade', () => {
        it('should return grade when found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockGradeEntity);

            const result = await repository.getGrade('student-123', 'assignment-123');

            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    student: { id: 'student-123' },
                    assignment: { id: 'assignment-123' },
                },
                relations: ['gradedBy', 'student', 'assignment'],
            });
            expect(result).toEqual(mockGradeEntity);
        });

        it('should return null when grade not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            const result = await repository.getGrade('non-existent-student', 'non-existent-assignment');

            expect(result).toBeNull();
        });

        it('should return grade with all relations loaded', async () => {
            const gradeWithRelations = {
                ...mockGradeEntity,
                assignment: mockAssignment,
                student: mockStudent,
                gradedBy: mockInstructor,
            };
            (repository.findOne as jest.Mock).mockResolvedValue(gradeWithRelations);

            const result = await repository.getGrade('student-123', 'assignment-123');

            expect(result.assignment).toBeDefined();
            expect(result.student).toBeDefined();
            expect(result.gradedBy).toBeDefined();
        });
    });

    describe('getFeedback', () => {
        it('should return feedback when grade found', async () => {
            const gradeWithFeedback = { ...mockGradeEntity, feedback: 'Great work!' };
            (repository.findOne as jest.Mock).mockResolvedValue(gradeWithFeedback);

            const result = await repository.getFeedback('assignment-123', 'student-123');

            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
                relations: ['assignment', 'student'],
            });
            expect(result).toBe('Great work!');
        });

        it('should return null when grade not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            const result = await repository.getFeedback('non-existent-assignment', 'non-existent-student');

            expect(result).toBeNull();
        });

        it('should return null when feedback is empty', async () => {
            const gradeWithoutFeedback = { ...mockGradeEntity, feedback: '' };
            (repository.findOne as jest.Mock).mockResolvedValue(gradeWithoutFeedback);

            const result = await repository.getFeedback('assignment-123', 'student-123');

            expect(result).toBeNull();
        });

        it('should return null when feedback is null', async () => {
            const gradeWithNullFeedback = { ...mockGradeEntity, feedback: null };
            (repository.findOne as jest.Mock).mockResolvedValue(gradeWithNullFeedback);

            const result = await repository.getFeedback('assignment-123', 'student-123');

            expect(result).toBeNull();
        });

        it('should return null when feedback is undefined', async () => {
            const gradeWithUndefinedFeedback = { ...mockGradeEntity, feedback: undefined };
            (repository.findOne as jest.Mock).mockResolvedValue(gradeWithUndefinedFeedback);

            const result = await repository.getFeedback('assignment-123', 'student-123');

            expect(result).toBeNull();
        });
    });

    describe('Edge Cases', () => {
        it('should handle grade with 0% percentage', async () => {
            const zeroGradeDto = { ...mockCreateGradeDto, gradePercentage: 0 };
            const zeroGradeEntity = { ...mockGradeEntity, gradePercentage: 0, status: 'fail' };

            submissionRepo.findOne.mockResolvedValue(mockSubmission);
            assignmentRepo.findOne.mockResolvedValue(mockAssignment);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(zeroGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(zeroGradeEntity);

            const result = await repository.createGrade(zeroGradeDto);

            expect(result.gradePercentage).toBe(0);
            expect(result.status).toBe('fail');
        });

        it('should handle grade with 100% percentage', async () => {
            const perfectGradeDto = { ...mockCreateGradeDto, gradePercentage: 100 };
            const perfectGradeEntity = { ...mockGradeEntity, gradePercentage: 100, status: 'graded' };

            submissionRepo.findOne.mockResolvedValue(mockSubmission);
            assignmentRepo.findOne.mockResolvedValue(mockAssignment);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(perfectGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(perfectGradeEntity);

            const result = await repository.createGrade(perfectGradeDto);

            expect(result.gradePercentage).toBe(100);
            expect(result.status).toBe('graded');
        });

        it('should handle missing relations in submission', async () => {
            const submissionWithoutRelations = { ...mockSubmission, assignment: null, student: null };
            submissionRepo.findOne.mockResolvedValue(submissionWithoutRelations);
            assignmentRepo.findOne.mockResolvedValue(mockAssignment);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockGradeEntity);
            (repository.save as jest.Mock).mockResolvedValue(mockGradeEntity);

            // Should still work as the repository uses the relations from separate queries
            const result = await repository.createGrade(mockCreateGradeDto);

            expect(result).toBeDefined();
        });

        it('should handle missing relations in assignment', async () => {
            const assignmentWithoutCreatedBy = { ...mockAssignment, createdBy: null };
            submissionRepo.findOne.mockResolvedValue(mockSubmission);
            assignmentRepo.findOne.mockResolvedValue(assignmentWithoutCreatedBy);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue({ ...mockGradeEntity, gradedBy: null });
            (repository.save as jest.Mock).mockResolvedValue({ ...mockGradeEntity, gradedBy: null });

            const result = await repository.createGrade(mockCreateGradeDto);

            expect(result.gradedBy).toBeNull();
        });
    });

    describe('Error Handling', () => {
        it('should handle database errors during grade creation', async () => {
            submissionRepo.findOne.mockResolvedValue(mockSubmission);
            assignmentRepo.findOne.mockResolvedValue(mockAssignment);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockGradeEntity);
            (repository.save as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(repository.createGrade(mockCreateGradeDto)).rejects.toThrow('Database connection failed');
        });

        it('should handle database errors during grade update', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockGradeEntity);
            (repository.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

            await expect(
                repository.updateGrade('assignment-123', 'student-123', mockUpdateGradeDto)
            ).rejects.toThrow('Update failed');
        });

        it('should handle database errors during feedback retrieval', async () => {
            (repository.findOne as jest.Mock).mockRejectedValue(new Error('Database query failed'));

            await expect(
                repository.getFeedback('assignment-123', 'student-123')
            ).rejects.toThrow('Database query failed');
        });
    });
});