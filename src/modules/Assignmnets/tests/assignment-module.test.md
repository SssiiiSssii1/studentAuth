# Assignment Module Unit Tests

This directory contains comprehensive unit tests for the Assignment module components.

## Test Files

### 1. `assignment.service.spec.ts`
Tests for the `AssignmentService` class covering:
- ✅ `addAssignment()` - Creating new assignments
- ✅ `editAssignment()` - Updating existing assignments 
- ✅ `deleteAssignment()` - Removing assignments
- ✅ `findAllAssignments()` - Retrieving all assignments
- ✅ `findAssignmentById()` - Finding assignment by ID
- ✅ `findAssignmentsByScheduledProgram()` - Finding assignments by program

### 2. `assignment.controller.spec.ts`
Tests for the `AssignmentController` class covering all endpoints:
- ✅ `POST /add-assignment` - Create assignment endpoint
- ✅ `GET /all-assignments` - Get all assignments endpoint
- ✅ `PUT /edit-assignment/:id` - Update assignment endpoint
- ✅ `DELETE /delete-assignment/:id` - Delete assignment endpoint
- ✅ `GET /assignment/:id` - Get assignment by ID endpoint
- ✅ `GET /by-program/:scheduledProgramId` - Get assignments by program endpoint

### 3. `assignment.repo.spec.ts`
Tests for the `AssignmentRepo` class covering:
- ✅ `createAssignment()` - Database assignment creation with validation
- ✅ `findAll()` - Retrieve all assignments with relations
- ✅ `updateAssignment()` - Update assignments with validation
- ✅ `deleteAssignment()` - Delete assignments
- ✅ `findAssignmentById()` - Find by ID with relations
- ✅ `findAssignmentsByScheduledProgram()` - Find by program with ordering

### 4. `test-helpers.ts`
Utility functions and mock factories:
- ✅ `createMockAssignmentEntity()` - Mock assignment entities
- ✅ `createMockScheduledProgram()` - Mock scheduled program entities
- ✅ `createMockInstructor()` - Mock instructor entities
- ✅ `createMockAssignmentDTO()` - Mock assignment DTOs
- ✅ `createMockUpdateAssignmentDTO()` - Mock update DTOs
- ✅ `createAssignmentArray()` - Generate multiple assignments
- ✅ Date range helpers for testing

## Test Coverage

### Service Layer Tests
- ✅ Service method functionality
- ✅ Error handling and propagation
- ✅ Repository interaction
- ✅ Business logic validation

### Controller Layer Tests  
- ✅ HTTP endpoint responses
- ✅ Request/response formatting
- ✅ Parameter validation
- ✅ Error response handling

### Repository Layer Tests
- ✅ Database operations
- ✅ Entity validation
- ✅ Relationship handling
- ✅ Business rule enforcement
- ✅ Exception scenarios

## Validation Tests Covered

### Business Rules
- ✅ Assignment title uniqueness
- ✅ End date after start date validation
- ✅ Assignment dates within program bounds
- ✅ Scheduled program existence validation
- ✅ Instructor existence validation

### Error Scenarios
- ✅ Not found exceptions
- ✅ Bad request exceptions
- ✅ Validation failures
- ✅ Database constraint violations

## Running the Tests

### Run all assignment module tests:
```bash
npm test -- assignment
```

### Run specific test file:
```bash
npm test assignment.service.spec.ts
npm test assignment.controller.spec.ts
npm test assignment.repo.spec.ts
```

### Run with coverage:
```bash
npm run test:cov -- assignment
```

### Watch mode for development:
```bash
npm run test:watch -- assignment
```

## Mock Data

All tests use consistent mock data from `test-helpers.ts`:
- **Mock Assignment ID**: `123e4567-e89b-12d3-a456-426614174000`
- **Mock Program ID**: `program-123`
- **Mock Instructor ID**: `instructor-123`
- **Test Date Range**: 2024-01-01 to 2024-01-15
- **Program Date Range**: 2023-12-01 to 2024-03-31

## Test Structure

Each test file follows the pattern:
1. **Setup** - Mock dependencies and test data
2. **Unit Tests** - Individual method testing
3. **Error Cases** - Exception scenarios
4. **Edge Cases** - Boundary conditions

## Dependencies Mocked

- `AssignmentRepo` - For service tests
- `AssignmentService` - For controller tests  
- `DataSource` - For repository tests
- `ScheduledProgramEntity` repository
- `InstructorEntity` repository
- TypeORM entity manager methods

## Notes

- All tests use Jest testing framework
- Mocks are reset between tests
- Tests cover both success and failure scenarios
- Date validation is thoroughly tested
- Relationship validation is included
- Error messages are validated for accuracy