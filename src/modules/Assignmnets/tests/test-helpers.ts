import { AssignmentEntity } from '../Entites/assignment.enitiy';
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity';
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity';
import { assignmentDTO } from '../DTOs/assignmnet.dto';
import { UpdateAssDto } from '../DTOs/updateAssDto';

export class AssignmentTestHelpers {
    static createMockAssignmentEntity(overrides?: Partial<AssignmentEntity>): AssignmentEntity {
        const defaultEntity: AssignmentEntity = {
            id: '123e4567-e89b-12d3-a456-426614174000',
            title: 'test assignment',
            requirements: 'Test requirements for the assignment',
            startDate: new Date('2024-01-01T00:00:00.000Z'),
            endDate: new Date('2024-01-15T23:59:59.000Z'),
            scheduledProgramId: 'program-123',
            createdById: 'instructor-123',
            createdAt: new Date('2023-12-15T10:00:00.000Z'),
            updatedAt: new Date('2023-12-15T10:00:00.000Z'),
            scheduledProgram: this.createMockScheduledProgram(),
            createdBy: this.createMockInstructor(),
            submissions: [],
            grades: []
        };

        return { ...defaultEntity, ...overrides };
    }

    static createMockScheduledProgram(overrides?: Partial<ScheduledProgramEntity>): ScheduledProgramEntity {
        const defaultProgram = {
            id: 'program-123',
            title: 'Web Development Bootcamp',
            description: 'Comprehensive web development program',
            start_date: new Date('2023-12-01T00:00:00.000Z'),
            end_date: new Date('2024-03-31T23:59:59.000Z'),
            createdAt: new Date('2023-11-01T10:00:00.000Z'),
            updatedAt: new Date('2023-11-01T10:00:00.000Z'),
        } as ScheduledProgramEntity;

        return { ...defaultProgram, ...overrides };
    }

    static createMockInstructor(overrides?: Partial<InstructorEntity>): InstructorEntity {
        const defaultInstructor = {
            id: 'instructor-123',
            name: 'Dr. Ahmed Mohamed',
            email: 'ahmed.mohamed@example.com',
            phoneNumber: '+1234567890',
            createdAt: new Date('2023-10-01T10:00:00.000Z'),
            updatedAt: new Date('2023-10-01T10:00:00.000Z'),
        } as InstructorEntity;

        return { ...defaultInstructor, ...overrides };
    }

    static createMockAssignmentDTO(overrides?: Partial<assignmentDTO>): assignmentDTO {
        const defaultDTO: assignmentDTO = {
            title: 'Final Project Assignment',
            requirements: 'Must include user authentication, database integration, and responsive design',
            startDate: new Date('2024-01-01T00:00:00.000Z'),
            endDate: new Date('2024-01-15T23:59:59.000Z'),
            scheduledProgramId: 'program-123',
            createdById: 'instructor-123'
        };

        return { ...defaultDTO, ...overrides };
    }

    static createMockUpdateAssignmentDTO(overrides?: Partial<UpdateAssDto>): UpdateAssDto {
        const defaultDTO: UpdateAssDto = {
            title: 'Updated Assignment Title',
            requirements: 'Updated requirements for the assignment',
            startDate: new Date('2024-01-02T00:00:00.000Z'),
            endDate: new Date('2024-01-16T23:59:59.000Z')
        };

        return { ...defaultDTO, ...overrides };
    }

    static createAssignmentArray(count: number): AssignmentEntity[] {
        return Array.from({ length: count }, (_, index) =>
            this.createMockAssignmentEntity({
                id: `assignment-${index + 1}`,
                title: `assignment ${index + 1}`,
                requirements: `Requirements for assignment ${index + 1}`,
                startDate: new Date(`2024-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`),
                endDate: new Date(`2024-01-${String(index + 15).padStart(2, '0')}T23:59:59.000Z`)
            })
        );
    }

    static getValidDateRange(): { startDate: Date; endDate: Date } {
        return {
            startDate: new Date('2024-01-01T00:00:00.000Z'),
            endDate: new Date('2024-01-15T23:59:59.000Z')
        };
    }

    static getInvalidDateRange(): { startDate: Date; endDate: Date } {
        return {
            startDate: new Date('2024-01-15T00:00:00.000Z'),
            endDate: new Date('2024-01-01T23:59:59.000Z')
        };
    }

    static getDateRangeOutsideProgram(): { startDate: Date; endDate: Date } {
        return {
            startDate: new Date('2023-11-01T00:00:00.000Z'),
            endDate: new Date('2024-04-30T23:59:59.000Z')
        };
    }
}