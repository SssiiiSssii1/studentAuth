import { Paginate, Roles, SwaggerDocumentationPaginationQuery, Public } from '@common/decorators'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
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

    @Post('create')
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
            name: true,
            email: true,
            created_at: true,
            updated_at: true,
        })
    }

    @Public()
    @Get('find-by-email')
    @ApiOperation({
        summary: 'Find student by email',
        description: 'Find a specific student by email address',
    })
    @ApiQuery({
        name: 'email',
        description: 'Email address of the student',
        example: 'ahmed.student@example.com',
        required: true,
    })
    @ApiResponse({
        status: 200,
        description: 'Student found successfully',
        type: StudentEntity,
    })
    @ApiResponse({
        status: 404,
        description: 'Student not found with this email',
    })
    async findStudentByEmail(@Query('email') email: string): Promise<StudentEntity> {
        return this.studentService.findOneBy({ email })
    }
}
