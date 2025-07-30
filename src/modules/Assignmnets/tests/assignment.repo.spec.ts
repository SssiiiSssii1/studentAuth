import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository, Not } from 'typeorm';
import { AssignmentRepo } from '../Repositories/assignment.repo';
import { AssignmentEntity } from '../Entites/assignment.enitiy';
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity';
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity';
import { assignmentDTO } from '../DTOs/assignmnet.dto';
import { UpdateAssDto } from '../DTOs/updateAssDto';

describe('AssignmentRepo', () => {
    let repository: AssignmentRepo;
    let dataSource: jest.Mocked<DataSource>;
    let scheduledProgramRepo: jest.Mocked<Repository<ScheduledProgramEntity>>;
    let instructorRepo: jest.Mocked<Repository<InstructorEntity>>;

    const mockScheduledProgram: ScheduledProgramEntity = {
        id: 'program-123',
        title: 'Test Program',
        start_date: new Date('2023-12-01'),
        end_date: new Date('2024-03-01'),
    } as ScheduledProgramEntity;

    const mockInstructor: InstructorEntity = {
        id: 'instructor-123',
        name: 'Test Instructor',
        email: 'test@example.com',
    } as InstructorEntity;

    const mockAssignmentEntity: AssignmentEntity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'test assignment',
        requirements: 'Test requirements',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-15'),
        scheduledProgramId: 'program-123',
        createdById: 'instructor-123',
        createdAt: new Date(),
        updatedAt: new Date(),
        scheduledProgram: mockScheduledProgram,
        createdBy: mockInstructor,
        submissions: [],
        grades: []
    };

    const mockCreateAssignmentDto: assignmentDTO = {
        title: 'Test Assignment',
        requirements: 'Test requirements',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-15'),
        scheduledProgramId: 'program-123',
        createdById: 'instructor-123'
    };

    const mockUpdateAssignmentDto: UpdateAssDto = {
        title: 'Updated Assignment',
        requirements: 'Updated requirements'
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

        scheduledProgramRepo = {
            findOneBy: jest.fn(),
        } as any;

        instructorRepo = {
            findOneBy: jest.fn(),
        } as any;

        const mockDataSource = {
            createEntityManager: jest.fn().mockReturnValue(mockEntityManager),
            getRepository: jest.fn().mockImplementation((entity) => {
                if (entity === ScheduledProgramEntity) return scheduledProgramRepo;
                if (entity === InstructorEntity) return instructorRepo;
                return mockEntityManager;
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentRepo,
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        repository = module.get<AssignmentRepo>(AssignmentRepo);
        dataSource = module.get(DataSource);

        // Mock repository methods
        jest.spyOn(repository, 'findOneBy').mockImplementation(jest.fn());
        jest.spyOn(repository, 'create').mockImplementation(jest.fn());
        jest.spyOn(repository, 'save').mockImplementation(jest.fn());
        jest.spyOn(repository, 'find').mockImplementation(jest.fn());
        jest.spyOn(repository, 'findOne').mockImplementation(jest.fn());
        jest.spyOn(repository, 'update').mockImplementation(jest.fn());
        jest.spyOn(repository, 'delete').mockImplementation(jest.fn());
    });

    it('should be defined', () => {
        expect(repository).toBeDefined();
    });

    describe('createAssignment', () => {
        beforeEach(() => {
            scheduledProgramRepo.findOneBy.mockResolvedValue(mockScheduledProgram);
            instructorRepo.findOneBy.mockResolvedValue(mockInstructor);
            (repository.findOneBy as jest.Mock).mockResolvedValue(null);
            (repository.create as jest.Mock).mockReturnValue(mockAssignmentEntity);
            (repository.save as jest.Mock).mockResolvedValue(mockAssignmentEntity);
        });

        it('should create assignment successfully', async () => {
            const result = await repository.createAssignment(mockCreateAssignmentDto);

            expect(scheduledProgramRepo.findOneBy).toHaveBeenCalledWith({ id: 'program-123' });
            expect(instructorRepo.findOneBy).toHaveBeenCalledWith({ id: 'instructor-123' });
            expect(repository.findOneBy).toHaveBeenCalledWith({ title: 'Test Assignment' });
            expect(repository.create).toHaveBeenCalled();
            expect(repository.save).toHaveBeenCalled();
            expect(result).toEqual(mockAssignmentEntity);
        });

        it('should throw NotFoundException when scheduled program not found', async () => {
            scheduledProgramRepo.findOneBy.mockResolvedValue(null);

            await expect(repository.createAssignment(mockCreateAssignmentDto)).rejects.toThrow(
                new NotFoundException({ message: 'Scheduled program with id program-123 not found' })
            );
        });

        it('should throw NotFoundException when instructor not found', async () => {
            instructorRepo.findOneBy.mockResolvedValue(null);

            await expect(repository.createAssignment(mockCreateAssignmentDto)).rejects.toThrow(
                new NotFoundException({ message: 'Instructor with id instructor-123 not found' })
            );
        });

        it('should throw BadRequestException when assignment title already exists', async () => {
            (repository.findOneBy as jest.Mock).mockResolvedValue(mockAssignmentEntity);

            await expect(repository.createAssignment(mockCreateAssignmentDto)).rejects.toThrow(
                new BadRequestException({ message: 'Assignment with title "Test Assignment" already exists' })
            );
        });

        it('should throw BadRequestException when end date is before start date', async () => {
            const invalidDto = {
                ...mockCreateAssignmentDto,
                endDate: new Date('2023-12-01'),
                startDate: new Date('2024-01-01')
            };

            await expect(repository.createAssignment(invalidDto)).rejects.toThrow(
                new BadRequestException({ message: 'End date must be after start date' })
            );
        });

        it('should throw BadRequestException when assignment dates are outside program dates', async () => {
            const invalidDto = {
                ...mockCreateAssignmentDto,
                startDate: new Date('2023-11-01'),
                endDate: new Date('2024-04-01')
            };

            await expect(repository.createAssignment(invalidDto)).rejects.toThrow(
                new BadRequestException({ message: 'Assignment dates must be within scheduled program dates' })
            );
        });
    });

    describe('findAll', () => {
        it('should return all assignments with relations', async () => {
            (repository.find as jest.Mock).mockResolvedValue([mockAssignmentEntity]);

            const result = await repository.findAll();

            expect(repository.find).toHaveBeenCalledWith({
                relations: {
                    scheduledProgram: true,
                    createdBy: true
                }
            });
            expect(result).toEqual([mockAssignmentEntity]);
        });
    });

    describe('updateAssignment', () => {
        beforeEach(() => {
            (repository.findOneBy as jest.Mock).mockResolvedValue(mockAssignmentEntity);
            scheduledProgramRepo.findOneBy.mockResolvedValue(mockScheduledProgram);
            (repository.update as jest.Mock).mockResolvedValue(undefined);
        });

        it('should update assignment successfully', async () => {
            (repository.findOneBy as jest.Mock)
                .mockResolvedValueOnce(mockAssignmentEntity) // first call for existing assignment
                .mockResolvedValueOnce(null) // second call for title uniqueness check
                .mockResolvedValueOnce({ ...mockAssignmentEntity, ...mockUpdateAssignmentDto }); // third call for return

            const result = await repository.updateAssignment(mockAssignmentEntity.id, mockUpdateAssignmentDto);

            expect(repository.update).toHaveBeenCalledWith(mockAssignmentEntity.id, {
                title: 'Updated Assignment',
                requirements: 'Updated requirements'
            });
            expect(result).toBeDefined();
        });

        it('should throw NotFoundException when assignment not found', async () => {
            (repository.findOneBy as jest.Mock).mockResolvedValue(null);

            await expect(repository.updateAssignment('non-existent-id', mockUpdateAssignmentDto)).rejects.toThrow(
                new NotFoundException({ message: 'Assignment not found' })
            );
        });

        it('should throw BadRequestException when title already exists', async () => {
            const existingAssignmentWithSameTitle = { ...mockAssignmentEntity, id: 'different-id' };
            (repository.findOneBy as jest.Mock)
                .mockResolvedValueOnce(mockAssignmentEntity) // existing assignment
                .mockResolvedValueOnce(existingAssignmentWithSameTitle); // title uniqueness check

            await expect(repository.updateAssignment(mockAssignmentEntity.id, mockUpdateAssignmentDto)).rejects.toThrow(
                new BadRequestException({ message: 'Assignment with title "Updated Assignment" already exists' })
            );
        });

        it('should throw BadRequestException when updated dates are invalid', async () => {
            const invalidUpdateDto = {
                startDate: new Date('2024-01-15'),
                endDate: new Date('2024-01-01')
            };

            await expect(repository.updateAssignment(mockAssignmentEntity.id, invalidUpdateDto)).rejects.toThrow(
                new BadRequestException('End date must be after start date')
            );
        });
    });

    describe('deleteAssignment', () => {
        it('should delete assignment successfully', async () => {
            (repository.findOneBy as jest.Mock).mockResolvedValue(mockAssignmentEntity);
            (repository.delete as jest.Mock).mockResolvedValue(undefined);

            await repository.deleteAssignment(mockAssignmentEntity.id);

            expect(repository.findOneBy).toHaveBeenCalledWith({ id: mockAssignmentEntity.id });
            expect(repository.delete).toHaveBeenCalledWith(mockAssignmentEntity.id);
        });

        it('should throw NotFoundException when assignment not found', async () => {
            (repository.findOneBy as jest.Mock).mockResolvedValue(null);

            await expect(repository.deleteAssignment('non-existent-id')).rejects.toThrow(
                new NotFoundException({ message: 'Assignment not found' })
            );
        });
    });

    describe('findAssignmentById', () => {
        it('should return assignment with relations', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(mockAssignmentEntity);

            const result = await repository.findAssignmentById(mockAssignmentEntity.id);

            expect(repository.findOne).toHaveBeenCalledWith({
                where: { id: mockAssignmentEntity.id },
                relations: {
                    scheduledProgram: true,
                    createdBy: true
                }
            });
            expect(result).toEqual(mockAssignmentEntity);
        });

        it('should return null when assignment not found', async () => {
            (repository.findOne as jest.Mock).mockResolvedValue(null);

            const result = await repository.findAssignmentById('non-existent-id');

            expect(result).toBeNull();
        });
    });

    describe('findAssignmentsByScheduledProgram', () => {
        it('should return assignments for scheduled program ordered by start date', async () => {
            (repository.find as jest.Mock).mockResolvedValue([mockAssignmentEntity]);

            const result = await repository.findAssignmentsByScheduledProgram('program-123');

            expect(repository.find).toHaveBeenCalledWith({
                where: { scheduledProgramId: 'program-123' },
                relations: {
                    scheduledProgram: true,
                    createdBy: true
                },
                order: {
                    startDate: 'ASC'
                }
            });
            expect(result).toEqual([mockAssignmentEntity]);
        });
    });
});