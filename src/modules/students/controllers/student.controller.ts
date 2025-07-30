import { Roles } from '@common/decorators'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import {
    Body,
    Controller,
    Post,
    UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CreateStudentDto } from '../dtos'
import { StudentEntity } from '../entities/student.entity'
import { StudentService } from '../services/student.service'

@ApiTags('students')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
@Controller('students')
export class StudentController {
    constructor(private readonly studentService: StudentService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new student',
        description: 'Create a new student with the provided information',
    })
    @ApiBody({ type: CreateStudentDto })
    @ApiResponse({
        status: 201,
        description: 'Student created successfully',
        type: StudentEntity,
    })
    @ApiResponse({
        status: 400,
        description: 'Bad Request - Invalid input data or validation errors',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing authentication token',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Student with this email already exists',
    })
    async createStudent(@Body() createDto: CreateStudentDto): Promise<StudentEntity> {
        return this.studentService.createStudent(createDto)
    }
} 