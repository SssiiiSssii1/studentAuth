import { AbstractRepository } from "@src/common";
import { AssignmentEntity } from "../Entites/assignment.enitiy";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource, Not } from "typeorm";
import { assignmentDTO } from "../DTOs/assignmnet.dto";
import { UpdateAssDto } from "../DTOs/updateAssDto";
import { ScheduledProgramEntity } from "@src/modules/scheduled-programs/entities/scheduled-program.entity";
import { InstructorEntity } from "@src/modules/instructors/entities/instructor.entity";

@Injectable()
export class AssignmentRepo extends AbstractRepository<AssignmentEntity> {
    constructor(private dataSource: DataSource) { super(AssignmentEntity, dataSource.createEntityManager()) }

    async createAssignment(assignment: assignmentDTO): Promise<AssignmentEntity> {
        // Check if scheduledProgram exists
        const scheduledProgram = await this.dataSource.getRepository(ScheduledProgramEntity).findOneBy({ id: assignment.scheduledProgramId });

        if (!scheduledProgram) {
            throw new NotFoundException({ message: `Scheduled program with id ${assignment.scheduledProgramId} not found` });
        }

        // Check if instructor exists
        const instructor = await this.dataSource.getRepository(InstructorEntity).findOneBy({ id: assignment.createdById });

        if (!instructor) {
            throw new NotFoundException({ message: `Instructor with id ${assignment.createdById} not found` });
        }

        // Check if title is unique
        const existingAssignment = await this.findOneBy({ title: assignment.title });
        if (existingAssignment) {
            throw new BadRequestException({ message: `Assignment with title "${assignment.title}" already exists` });
        }

        // check if end date is after start date
        if (assignment.endDate < assignment.startDate) {
            throw new BadRequestException({ message: 'End date must be after start date' });
        }

        // Check if assignment dates are within scheduled program dates
        if (assignment.startDate < scheduledProgram.start_date || assignment.endDate > scheduledProgram.end_date) {
            throw new BadRequestException({ message: `Assignment dates must be within scheduled program dates` });
        }

        const newAssignment = this.create({
            title: assignment.title,
            requirements: assignment.requirements,
            startDate: assignment.startDate,
            endDate: assignment.endDate,
            scheduledProgram,
            createdBy: instructor,
        });

        return await this.save(newAssignment);
    }

    async findAll(): Promise<AssignmentEntity[]> {
        return await this.find({
            relations: {
                scheduledProgram: true,
                createdBy: true
            }
        });
    }

    async updateAssignment(id: string, assignment: UpdateAssDto): Promise<AssignmentEntity | null> {
        const existingAssignment = await this.findOneBy({ id });
        if (!existingAssignment) {
            throw new NotFoundException({ message: 'Assignment not found' });
        }

        // Check if title is unique (only if title is being updated)
        if (assignment.title) {
            const existingAssignmentWithTitle = await this.findOneBy({ title: assignment.title, id: Not(id) });
            if (existingAssignmentWithTitle) {
                throw new BadRequestException({ message: `Assignment with title "${assignment.title}" already exists` });
            }
        }

        // Get effective dates (use existing if not provided)
        const startDate = assignment.startDate || existingAssignment.startDate;
        const endDate = assignment.endDate || existingAssignment.endDate;

        // check if end date is after start date
        if (endDate < startDate) {
            throw new BadRequestException('End date must be after start date');
        }

        // check if assignment dates are within scheduled program dates
        const scheduledProgram = await this.dataSource.getRepository(ScheduledProgramEntity).findOneBy({ id: existingAssignment.scheduledProgramId });
        if (scheduledProgram) {
            if (startDate < scheduledProgram.start_date || endDate > scheduledProgram.end_date) {
                throw new BadRequestException({ message: `Assignment dates must be within scheduled program dates` });
            }
        }

        // Prepare update data (only include fields that are provided)
        const updateData: Partial<AssignmentEntity> = {};
        if (assignment.title) updateData.title = assignment.title;
        if (assignment.requirements) updateData.requirements = assignment.requirements;
        if (assignment.startDate) updateData.startDate = assignment.startDate;
        if (assignment.endDate) updateData.endDate = assignment.endDate;

        // update assignment
        await this.update(id, updateData);
        return await this.findOneBy({ id })
    }
    async deleteAssignment(id: string): Promise<void> {
        const assignment = await this.findOneBy({ id });

        if (!assignment) {
            throw new NotFoundException({ message: 'Assignment not found' });
        }

        await this.delete(id);
    }

    async findAssignmentById(id: string): Promise<AssignmentEntity | null> {
        return await this.findOne({
            where: { id },
            relations: {
                scheduledProgram: true,
                createdBy: true
            }
        });
    }

    async findAssignmentsByScheduledProgram(scheduledProgramId: string): Promise<AssignmentEntity[]> {
        return await this.find({
            where: { scheduledProgramId },
            relations: {
                scheduledProgram: true,
                createdBy: true
            },
            order: {
                startDate: 'ASC'
            }
        });
    }
}