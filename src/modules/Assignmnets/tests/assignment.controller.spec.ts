import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentController } from '../controllers/Assignmnet.controller';
import { AssignmentService } from '../services/Assignment.service';
import { AssignmentEntity } from '../Entites/assignment.enitiy';
import { assignmentDTO } from '../DTOs/assignmnet.dto';
import { UpdateAssDto } from '../DTOs/updateAssDto';

describe('AssignmentController', () => {
    let controller: AssignmentController;
    let service: jest.Mocked<AssignmentService>;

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
        scheduledProgram: null,
        createdBy: null,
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
        const mockService = {
            addAssignment: jest.fn(),
            editAssignment: jest.fn(),
            deleteAssignment: jest.fn(),
            findAllAssignments: jest.fn(),
            findAssignmentById: jest.fn(),
            findAssignmentsByScheduledProgram: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AssignmentController],
            providers: [
                {
                    provide: AssignmentService,
                    useValue: mockService,
                },
            ],
        }).compile();

        controller = module.get<AssignmentController>(AssignmentController);
        service = module.get(AssignmentService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('createAssignment', () => {
        it('should create assignment and return success response', async () => {
            service.addAssignment.mockResolvedValue(mockAssignmentEntity);

            const result = await controller.createAssignment(mockCreateAssignmentDto);

            expect(service.addAssignment).toHaveBeenCalledWith(mockCreateAssignmentDto);
            expect(result).toEqual({
                message: 'Assignment created successfully',
                data: mockAssignmentEntity
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Service error');
            service.addAssignment.mockRejectedValue(error);

            await expect(controller.createAssignment(mockCreateAssignmentDto)).rejects.toThrow(error);
        });
    });

    describe('findAllAssignments', () => {
        it('should return all assignments with success message', async () => {
            const assignments = [mockAssignmentEntity];
            service.findAllAssignments.mockResolvedValue(assignments);

            const result = await controller.findAllAssignments();

            expect(service.findAllAssignments).toHaveBeenCalled();
            expect(result).toEqual({
                message: 'Assignments fetched successfully',
                data: assignments
            });
        });

        it('should return empty array when no assignments exist', async () => {
            service.findAllAssignments.mockResolvedValue([]);

            const result = await controller.findAllAssignments();

            expect(result).toEqual({
                message: 'Assignments fetched successfully',
                data: []
            });
        });
    });

    describe('editAssignment', () => {
        it('should update assignment and return success response', async () => {
            const updatedAssignment = { ...mockAssignmentEntity, ...mockUpdateAssignmentDto };
            service.editAssignment.mockResolvedValue(updatedAssignment);

            const result = await controller.editAssignment(mockAssignmentEntity.id, mockUpdateAssignmentDto);

            expect(service.editAssignment).toHaveBeenCalledWith(mockAssignmentEntity.id, mockUpdateAssignmentDto);
            expect(result).toEqual({
                message: 'Assignment updated successfully',
                data: updatedAssignment
            });
        });

        it('should handle assignment not found', async () => {
            service.editAssignment.mockResolvedValue(null);

            const result = await controller.editAssignment('non-existent-id', mockUpdateAssignmentDto);

            expect(result).toEqual({
                message: 'Assignment updated successfully',
                data: null
            });
        });
    });

    describe('deleteAssignment', () => {
        it('should delete assignment and return success message', async () => {
            service.deleteAssignment.mockResolvedValue(undefined);

            const result = await controller.deleteAssignment(mockAssignmentEntity.id);

            expect(service.deleteAssignment).toHaveBeenCalledWith(mockAssignmentEntity.id);
            expect(result).toEqual({
                message: 'Assignment deleted successfully'
            });
        });

        it('should propagate service errors', async () => {
            const error = new Error('Delete failed');
            service.deleteAssignment.mockRejectedValue(error);

            await expect(controller.deleteAssignment(mockAssignmentEntity.id)).rejects.toThrow(error);
        });
    });

    describe('findAssignmentById', () => {
        it('should return assignment by id with success message', async () => {
            service.findAssignmentById.mockResolvedValue(mockAssignmentEntity);

            const result = await controller.findAssignmentById(mockAssignmentEntity.id);

            expect(service.findAssignmentById).toHaveBeenCalledWith(mockAssignmentEntity.id);
            expect(result).toEqual({
                message: 'Assignment fetched successfully',
                data: mockAssignmentEntity
            });
        });

        it('should handle assignment not found', async () => {
            const error = new Error('Assignment not found');
            service.findAssignmentById.mockRejectedValue(error);

            await expect(controller.findAssignmentById('non-existent-id')).rejects.toThrow(error);
        });
    });

    describe('findAssignmentsByScheduledProgram', () => {
        it('should return assignments for scheduled program with success message', async () => {
            const assignments = [mockAssignmentEntity];
            service.findAssignmentsByScheduledProgram.mockResolvedValue(assignments);

            const result = await controller.findAssignmentsByScheduledProgram('program-123');

            expect(service.findAssignmentsByScheduledProgram).toHaveBeenCalledWith('program-123');
            expect(result).toEqual({
                message: 'Assignments fetched successfully',
                data: assignments
            });
        });

        it('should return empty array when no assignments exist for program', async () => {
            service.findAssignmentsByScheduledProgram.mockResolvedValue([]);

            const result = await controller.findAssignmentsByScheduledProgram('program-123');

            expect(result).toEqual({
                message: 'Assignments fetched successfully',
                data: []
            });
        });
    });
});