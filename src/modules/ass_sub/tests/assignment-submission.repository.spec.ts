import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository';
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity';
import { AssignmentEntity } from '@src/modules/Assignmnets/Entites/assignment.enitiy';
import { StudentEntity } from '@src/modules/students/entities/student.entity';
import { GradesEntity } from '@src/modules/Grades/Entities/grades.entity';
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto';

describe('AssignmentSubmissionRepository', () => {
    let repository: AssignmentSubmissionRepository;
    let dataSource: jest.Mocked<DataSource>;
    let assignmentRepo: jest.Mocked<Repository<AssignmentEntity>>;
    let studentRepo: jest.Mocked<Repository<StudentEntity>>;
    let gradeRepo: jest.Mocked<Repository<GradesEntity>>;

    const mockStudent: StudentEntity = {
        id: 'student-123',
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@example.com',
        phone_number: '+1234567890',
        enrollment_number: 'STU2024001',
        createdAt: new Date(),
        updatedAt: new Date(),
    } as StudentEntity;

    const mockAssignment: AssignmentEntity = {
        id: 'assignment-123',
        title: 'Final Project',
        requirements: 'Build a web application',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
    } as AssignmentEntity;

    const mockSubmissionEntity: AssignmentSubmissionEntity = {
        id: 'submission-123',
        assignment_id: 'assignment-123',
        student_id: 'student-123',
        assignment: mockAssignment,
        student: mockStudent,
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

    const mockGrade: GradesEntity = {
        id: 'grade-123',
        gradePercentage: 85,
        feedback: 'Great work!',
        status: 'graded',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
        gradedById: 'instructor-123',
        gradeAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    } as GradesEntity;

    beforeEach(async () => {
        const mockEntityManager = {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            remove: jest.fn(),
        };

        assignmentRepo = {
            findOneBy: jest.fn(),
        } as any;

        studentRepo = {
            findOneBy: jest.fn(),
        } as any;

        gradeRepo = {
            findOne: jest.fn(),
            remove: jest.fn(),
        } as any;

        const mockDataSource = {
            createEntityManager: jest.fn().mockReturnValue(mockEntityManager),
            getRepository: jest.fn().mockImplementation((entity) => {
                if (entity === AssignmentEntity) return assignmentRepo;
                if (entity === StudentEntity) return studentRepo;
                if (entity === GradesEntity) return gradeRepo;
                return mockEntityManager;
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentSubmissionRepository,
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        repository = module.get<AssignmentSubmissionRepository>(AssignmentSubmissionRepository);
        dataSource = module.get(DataSource);

        // Mock repository methods
        jest.spyOn(repository, 'findOne').mockImplementation(jest.fn());
        jest.spyOn(repository, 'find').mockImplementation(jest.fn());
        jest.spyOn(repository, 'create').mockImplementation(jest.fn());
        jest.spyOn(repository, 'save').mockImplementation(jest.fn());
        jest.spyOn(repository, 'remove').mockImplementation(jest.fn());
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(repository).toBeDefined();
    });

    describe('createSubmission', () => {
        beforeEach(() => {
            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockSubmissionEntity);
            (repository.save as jest.Mock).mockResolvedValue(mockSubmissionEntity);
        });

        it('should create submission successfully when no existing submission', async () => {
            const result = await repository.createSubmission(mockCreateSubmissionDto);

            expect(assignmentRepo.findOneBy).toHaveBeenCalledWith({ id: 'assignment-123' });
            expect(studentRepo.findOneBy).toHaveBeenCalledWith({ id: 'student-123' });
            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
                relations: ['assignment', 'student'],
            });
            expect(repository.create).toHaveBeenCalledWith({
                ...mockCreateSubmissionDto,
                assignment: mockAssignment,
                student: mockStudent,
            });
            expect(repository.save).toHaveBeenCalled();
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should throw NotFoundException when assignment not found', async () => {
            assignmentRepo.findOneBy.mockResolvedValue(null);

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                new NotFoundException({ message: 'Assignment not found' })
            );
        });

        it('should throw NotFoundException when student not found', async () => {
            studentRepo.findOneBy.mockResolvedValue(null);

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                new NotFoundException({ message: 'Student not found' })
            );
        });

        it('should throw ConflictException when submission exists and not graded', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(null);

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                new ConflictException('Submission already exists and not graded yet')
            );
        });

        it('should throw ConflictException when student already passed assignment', async () => {
            const passingGrade = { ...mockGrade, gradePercentage: 85 };
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(passingGrade);

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                new ConflictException('You already passed this assignment')
            );
        });

        it('should allow resubmission when student failed previous attempt', async () => {
            const failingGrade = { ...mockGrade, gradePercentage: 40 };
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(failingGrade);
            gradeRepo.remove.mockResolvedValue(undefined);
            (repository.remove as jest.Mock).mockResolvedValue(undefined);

            const result = await repository.createSubmission(mockCreateSubmissionDto);

            expect(gradeRepo.remove).toHaveBeenCalledWith(failingGrade);
            expect(repository.remove).toHaveBeenCalledWith(mockSubmissionEntity);
            expect(repository.create).toHaveBeenCalledWith({
                ...mockCreateSubmissionDto,
                assignment: mockAssignment,
                student: mockStudent,
            });
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should handle submission with no files', async () => {
            const dtoWithoutFiles = { ...mockCreateSubmissionDto, submission_files: undefined };
            const entityWithoutFiles = { ...mockSubmissionEntity, submission_files: undefined };
            (repository.create as jest.Mock).mockReturnValue(entityWithoutFiles);
            (repository.save as jest.Mock).mockResolvedValue(entityWithoutFiles);

            const result = await repository.createSubmission(dtoWithoutFiles);

            expect(result.submission_files).toBeUndefined();
        });

        it('should handle submission with multiple files', async () => {
            const multipleFiles = [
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
            ];
            const dtoWithMultipleFiles = { ...mockCreateSubmissionDto, submission_files: multipleFiles };

            const result = await repository.createSubmission(dtoWithMultipleFiles);

            expect(repository.create).toHaveBeenCalledWith({
                ...dtoWithMultipleFiles,
                assignment: mockAssignment,
                student: mockStudent,
            });
        });
    });

    describe('findAllSubmissions', () => {
        it('should return all submissions with limited selection', async () => {
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);

            const result = await repository.findAllSubmissions();

            expect(repository.find).toHaveBeenCalledWith({
                select: {
                    assignment: {
                        id: true
                    },
                    student: {
                        id: true
                    }
                },
                relations: ['assignment', 'student']
            });
            expect(result).toEqual(submissions);
        });

        it('should return empty array when no submissions exist', async () => {
            (repository.find as jest.Mock).mockResolvedValue([]);

            const result = await repository.findAllSubmissions();

            expect(result).toEqual([]);
        });
    });

    describe('findSubmissionById', () => {
        it('should return submission when found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);

            const result = await repository.findSubmissionById('submission-123');

            expect(repository.findOne).toHaveBeenCalledWith({
                where: { id: 'submission-123' },
                relations: ['assignment', 'student']
            });
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when submission not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            const result = await repository.findSubmissionById('non-existent-id');

            expect(result).toBeNull();
        });
    });

    describe('findSubmissionsByAssignment', () => {
        it('should return submissions for specific assignment', async () => {
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);

            const result = await repository.findSubmissionsByAssignment('assignment-123');

            expect(repository.find).toHaveBeenCalledWith({
                where: { assignment_id: 'assignment-123' },
                relations: ['assignment', 'student']
            });
            expect(result).toEqual(submissions);
        });

        it('should return empty array when no submissions for assignment', async () => {
            (repository.find as jest.Mock).mockResolvedValue([]);

            const result = await repository.findSubmissionsByAssignment('assignment-123');

            expect(result).toEqual([]);
        });
    });

    describe('findSubmissionsByStudent', () => {
        it('should return submissions for specific student', async () => {
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);

            const result = await repository.findSubmissionsByStudent('student-123');

            expect(repository.find).toHaveBeenCalledWith({
                where: { student_id: 'student-123' },
                relations: ['assignment', 'student']
            });
            expect(result).toEqual(submissions);
        });
    });

    describe('findSubmissionByAssignmentAndStudent', () => {
        it('should return submission for specific assignment and student', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);

            const result = await repository.findSubmissionByAssignmentAndStudent('assignment-123', 'student-123');

            expect(repository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment_id: 'assignment-123',
                    student_id: 'student-123'
                },
                relations: ['assignment', 'student']
            });
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when no submission found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            const result = await repository.findSubmissionByAssignmentAndStudent('assignment-123', 'student-123');

            expect(result).toBeNull();
        });
    });

    describe('viewSubmissionsByAssignment', () => {
        it('should return formatted submissions with grade status', async () => {
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);
            gradeRepo.findOne.mockResolvedValue(mockGrade);

            const result = await repository.viewSubmissionsByAssignment('assignment-123');

            expect(repository.find).toHaveBeenCalledWith({
                where: { assignment_id: 'assignment-123' },
                relations: ['assignment', 'student'],
            });
            expect(gradeRepo.findOne).toHaveBeenCalledWith({
                where: {
                    student: { id: 'student-123' },
                    assignment: { id: 'assignment-123' }
                },
            });
            expect(result).toEqual([
                {
                    submissionId: 'submission-123',
                    studentName: 'John Doe',
                    submittedAt: mockSubmissionEntity.submitted_at,
                    fileUrl: mockSubmissionEntity.submission_files,
                    comment: mockSubmissionEntity.comment,
                    grade: '85/100',
                    status: 'Graded',
                }
            ]);
        });

        it('should show Fail status for failing grades', async () => {
            const failingGrade = { ...mockGrade, gradePercentage: 40 };
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);
            gradeRepo.findOne.mockResolvedValue(failingGrade);

            const result = await repository.viewSubmissionsByAssignment('assignment-123');

            expect(result[0].status).toBe('Fail');
            expect(result[0].grade).toBe('40/100');
        });

        it('should show Not-Submitted status when no grade exists', async () => {
            const submissions = [mockSubmissionEntity];
            (repository.find as jest.Mock).mockResolvedValue(submissions);
            gradeRepo.findOne.mockResolvedValue(null);

            const result = await repository.viewSubmissionsByAssignment('assignment-123');

            expect(result[0].status).toBe('Not-Submitted');
            expect(result[0].grade).toBeNull();
        });

        it('should handle multiple submissions with different statuses', async () => {
            const student2 = { ...mockStudent, id: 'student-456', first_name: 'Jane', last_name: 'Smith' };
            const submission2 = { ...mockSubmissionEntity, id: 'submission-456', student_id: 'student-456', student: student2 };
            const submissions = [mockSubmissionEntity, submission2];

            (repository.find as jest.Mock).mockResolvedValue(submissions);
            gradeRepo.findOne
                .mockResolvedValueOnce(mockGrade) // First student has grade
                .mockResolvedValueOnce(null); // Second student has no grade

            const result = await repository.viewSubmissionsByAssignment('assignment-123');

            expect(result).toHaveLength(2);
            expect(result[0].studentName).toBe('John Doe');
            expect(result[0].status).toBe('Graded');
            expect(result[1].studentName).toBe('Jane Smith');
            expect(result[1].status).toBe('Not-Submitted');
        });
    });

    describe('deleteSubmission', () => {
        it('should delete submission successfully when not graded', async () => {
            (repository.findSubmissionById as jest.Mock) = jest.fn().mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(null);
            (repository.remove as jest.Mock).mockResolvedValue(undefined);

            await repository.deleteSubmission('submission-123');

            expect(repository.findSubmissionById).toHaveBeenCalledWith('submission-123');
            expect(gradeRepo.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: 'assignment-123' },
                    student: { id: 'student-123' },
                },
            });
            expect(repository.remove).toHaveBeenCalledWith(mockSubmissionEntity);
        });

        it('should throw NotFoundException when submission not found', async () => {
            (repository.findSubmissionById as jest.Mock) = jest.fn().mockResolvedValue(null);

            await expect(repository.deleteSubmission('non-existent-id')).rejects.toThrow(
                new NotFoundException('Submission not found')
            );
        });

        it('should throw ConflictException when trying to delete graded submission', async () => {
            (repository.findSubmissionById as jest.Mock) = jest.fn().mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(mockGrade);

            await expect(repository.deleteSubmission('submission-123')).rejects.toThrow(
                new ConflictException('Cannot delete graded submission')
            );
        });
    });

    describe('Edge Cases', () => {
        it('should handle submission with empty comment', async () => {
            const dtoWithEmptyComment = { ...mockCreateSubmissionDto, comment: '' };
            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue({ ...mockSubmissionEntity, comment: '' });
            (repository.save as jest.Mock).mockResolvedValue({ ...mockSubmissionEntity, comment: '' });

            const result = await repository.createSubmission(dtoWithEmptyComment);

            expect(result.comment).toBe('');
        });

        it('should handle submission with no comment', async () => {
            const dtoWithoutComment = { ...mockCreateSubmissionDto, comment: undefined };
            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue({ ...mockSubmissionEntity, comment: undefined });
            (repository.save as jest.Mock).mockResolvedValue({ ...mockSubmissionEntity, comment: undefined });

            const result = await repository.createSubmission(dtoWithoutComment);

            expect(result.comment).toBeUndefined();
        });

        it('should handle large file submissions', async () => {
            const largeFile = {
                filename: 'large_project.zip',
                url: 'https://storage.example.com/large_project.zip',
                size: 104857600, // 100MB
                type: 'application/zip'
            };
            const dtoWithLargeFile = { ...mockCreateSubmissionDto, submission_files: [largeFile] };

            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockSubmissionEntity);
            (repository.save as jest.Mock).mockResolvedValue(mockSubmissionEntity);

            await repository.createSubmission(dtoWithLargeFile);

            expect(repository.create).toHaveBeenCalledWith({
                ...dtoWithLargeFile,
                assignment: mockAssignment,
                student: mockStudent,
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle database errors during submission creation', async () => {
            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockSubmissionEntity);
            (repository.save as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                'Database connection failed'
            );
        });

        it('should handle errors during grade cleanup in resubmission', async () => {
            const failingGrade = { ...mockGrade, gradePercentage: 40 };
            assignmentRepo.findOneBy.mockResolvedValue(mockAssignment);
            studentRepo.findOneBy.mockResolvedValue(mockStudent);
            (repository.findOne as jest.Mock).mockResolvedValue(mockSubmissionEntity);
            gradeRepo.findOne.mockResolvedValue(failingGrade);
            gradeRepo.remove.mockRejectedValue(new Error('Failed to remove grade'));

            await expect(repository.createSubmission(mockCreateSubmissionDto)).rejects.toThrow(
                'Failed to remove grade'
            );
        });

        it('should handle database errors during submission lookup', async () => {
            (repository.findOne as jest.Mock).mockRejectedValue(new Error('Database query failed'));

            await expect(repository.findSubmissionById('submission-123')).rejects.toThrow(
                'Database query failed'
            );
        });
    });
});