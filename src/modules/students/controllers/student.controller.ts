import { Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Pagination } from '@src/common/dtos'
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
        return this.studentService.create(createDto)
    }

    @Get()
    @ApiOperation({
        summary: 'Get all students',
        description: 'Get all students',
    })
    @ApiResponse({
        status: 200,
        description: 'Students fetched successfully',
        type: [StudentEntity],
    })
    @SwaggerDocumentationPaginationQuery()
    async getStudents(@Paginate() pagination: Pagination): Promise<{
        totalCount: number
        pages: number
        items: StudentEntity[]
    }> {
        return this.studentService.findAllWithPagination({}, ['submissions', 'grades'], pagination, {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            created_at: true,
            updated_at: true,
        })
    }
}
