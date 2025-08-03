import { AbstractRepository } from "@src/common";
import { AssignmentEntity } from "../entities/assignment.entity";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource, Not } from "typeorm";
import { assignmentDTO } from "../DTOs/assignment.dto";
import { UpdateAssDto } from "../DTOs/update-assignment.dto";

import { ScheduledProgramRepository } from "@src/modules/scheduled-programs/repositories/scheduled-program.repository";
import { InstructorRepository } from "@src/modules/instructors/repositories/instructor.repository";

@Injectable()
export class AssignmentRepo extends AbstractRepository<AssignmentEntity> {
    constructor(
        private dataSource: DataSource,
        private scheduledProgramRepository: ScheduledProgramRepository,
        private instructorRepository: InstructorRepository
    ) {
        super(AssignmentEntity, dataSource.createEntityManager())
    }

    async createAssignment(assignment: assignmentDTO): Promise<AssignmentEntity> {
        // Check if scheduledProgram exists
        const scheduledProgram = await this.scheduledProgramRepository.findOneBy({ id: assignment.scheduledProgramId });

        if (!scheduledProgram) {
            throw new NotFoundException({ message: `Scheduled program with id ${assignment.scheduledProgramId} not found` });
        }

        // Check if instructor exists
        const instructor = await this.instructorRepository.findOneBy({ id: assignment.createdById });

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
        const scheduledProgram = await this.scheduledProgramRepository.findOneBy({ id: existingAssignment.scheduledProgramId });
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




}