# nestjs-smart-docs

**Declarative, DRY, and frontend-aware Swagger powered by NestJS**

A comprehensive NestJS package that eliminates API documentation boilerplate, resolves circular references for frontend code generators, and ensures your Swagger/OpenAPI specs are complete and accurate.

## 🎯 Why nestjs-smart-docs?

Modern frontend teams rely on tools like `kubb/swagger` to auto-generate types, API hooks, zod schemas, and fetchers. These tools need **complete and accurate** Swagger/OpenAPI definitions to work properly.

### Problems We Solve

❌ **Before**: Heavy boilerplate for every field

```typescript
@ApiProperty({ example: 'user@example.com', description: 'Valid email address' })
@IsEmail({}, { message: 'Email must be valid' })
@MaxLength(255)
email: string
```

✅ **After**: One-line field decoration

```typescript
@EmailField({ example: 'user@example.com', message: 'Email must be valid', maxLength: 255 })
email: string
```

❌ **Before**: Missing error documentation → `unknown` types in kubb output

```typescript
// No error responses documented
@Get()
async findUser() { /* ... */ }
```

✅ **After**: Automatic error response documentation

```typescript
@Get()
@ApiCrudResponses(UserDto) // Automatically adds 400, 401, 403, 404, 500 responses
async findUser() { /* ... */ }
```

❌ **Before**: Circular references break kubb/zod

```typescript
// Program → Session → Program causes z.lazy(() => programSchema)
program: z.lazy(() => programSchema) // Breaks frontend usage
```

✅ **After**: Circular-safe schema generation

```typescript
@KubbSafe() // Flattens relationships automatically
export class ProgramEntity {
  /* ... */
}
```

## 🚀 Quick Start

### 1. Installation

The package is already included in your project at `src/common/smart-docs/`

### 2. Add to Your App Module

```typescript
import { SmartDocsModule } from '@common/smart-docs'

@Module({
  imports: [
    SmartDocsModule.forRoot({
      enableCircularReferenceResolution: true,
      enableAutomaticErrorDocumentation: true,
      enableKubbOptimizations: true,
    }),
    // ... your other modules
  ],
})
export class AppModule {}
```

### 3. Enhance Your Swagger Setup

```typescript
// In your main.ts
import { SwaggerEnhancerService } from '@common/smart-docs'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())

  // Get the swagger enhancer
  const swaggerEnhancer = app.get(SwaggerEnhancerService)

  // Create Swagger config
  const config = new DocumentBuilder().setTitle('Your API').setVersion('1.0').build()

  const document = SwaggerModule.createDocument(app, config)

  // Enhance the document with smart-docs
  const enhancedDocument = swaggerEnhancer.enhanceOpenAPIDocument(document)

  SwaggerModule.setup('api', app, enhancedDocument)
}
```

## 📝 Smart Field Decorators

Replace verbose validation + API property combinations with single decorators:

### Email Fields

```typescript
@EmailField({ example: 'user@example.com', maxLength: 255 })
email: string
```

### Password Fields

```typescript
@PasswordField({ minLength: 8, message: 'Password must be at least 8 characters' })
password: string
```

### Name Fields

```typescript
@NameField({ example: 'John Smith', maxLength: 255 })
name: string
```

### UUID Fields

```typescript
@UUIDField({ version: '7', example: '123e4567-e89b-12d3-a456-426614174000' })
id: string
```

### Optional String Fields

```typescript
@OptionalStringField({ maxLength: 2000, description: 'Optional description' })
description?: string
```

### UUID Arrays (Common in your codebase)

```typescript
@OptionalUUIDArrayField({
  example: ['123e4567-e89b-12d3-a456-426614174000'],
  description: 'Array of tag IDs'
})
tag_ids?: string[]
```

## 🎯 Smart Response Decorators

### Automatic CRUD Responses

```typescript
@Get(':id')
@ApiCrudResponses(UserDto) // Adds 200, 400, 401, 403, 404, 500 responses
async findOne(@Param('id') id: string) { /* ... */ }
```

### Paginated Responses

```typescript
@Get()
@ApiPaginatedResponse(UserDto, 'Paginated list of users')
async findAll() { /* ... */ }
```

### Custom Response Configuration

```typescript
@Post()
@SmartResponse({
  success: CreateUserResponseDto,
  successStatus: 201,
  errors: [
    { status: 409, type: ConflictErrorResponse, description: 'User already exists' }
  ],
  includeCommonErrors: true
})
async create(@Body() dto: CreateUserDto) { /* ... */ }
```

## 🔄 Circular Reference Resolution

Mark entities as kubb-safe to prevent circular reference issues:

```typescript
@Entity('programs')
@KubbSafe() // Automatically flattens circular relationships
export class ProgramEntity {
  @OneToMany(() => SessionEntity, session => session.program)
  sessions: SessionEntity[] // Will be flattened to simple references
}

@Entity('sessions')
@FrontendOptimized({ maxNestingDepth: 2 })
export class SessionEntity {
  @ManyToOne(() => ProgramEntity)
  program: ProgramEntity // Will be simplified for kubb
}
```

## 🔧 Advanced Features

### Schema Registry

```typescript
// Auto-register schemas for transformation
SmartDocsModule.forRoot({
  schemas: {
    autoRegister: true,
    registerClasses: [UserDto, ProgramDto, SessionDto],
    excludeClasses: [InternalDto],
  },
})
```

### Custom Schema Transforms

```typescript
@SmartSchema({
  circularReference: {
    maxDepth: 2,
    excludeProperties: ['heavyRelation'],
    simpleReferenceProperties: ['id', 'name', 'title'],
  },
  transformRelations: true,
})
export class MyDto {
  /* ... */
}
```

### Global Error Integration

The package automatically detects your existing `GlobalExceptionFilter` and documents the error structure:

```typescript
// Your existing error structure is automatically documented
{
  statusCode: 400,
  message: 'Validation failed',
  error: 'Bad Request',
  errors?: [{ field: 'email', message: 'Email must be valid' }]
}
```

## 🎨 Generated Output Benefits

### For kubb/swagger:

- ✅ All error responses have proper types (no more `unknown`)
- ✅ No circular references causing `z.lazy()`
- ✅ Clean, flat schemas that generate efficient frontend code
- ✅ Proper validation error shapes for form handling

### For Your API:

- ✅ Complete Swagger documentation
- ✅ Consistent error responses across all endpoints
- ✅ Rich examples and descriptions for every field
- ✅ Frontend-optimized schema structure

## 📊 Before vs After Comparison

### DTO Definition

**Before** (13 lines of boilerplate):

```typescript
export class CreateInstructorDto {
  @ApiProperty({ example: 'John Smith', description: 'Full name', maxLength: 255 })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  name: string

  @ApiProperty({ example: 'john@example.com', description: 'Email', maxLength: 255 })
  @IsEmail()
  @MaxLength(255)
  email: string
}
```

**After** (6 lines, same functionality):

```typescript
export class CreateInstructorDto {
  @NameField({ example: 'John Smith', description: 'Full name', maxLength: 255 })
  name: string

  @EmailField({ example: 'john@example.com', description: 'Email', maxLength: 255 })
  email: string
}
```

### Controller Responses

**Before** (manual error documentation):

```typescript
@Get(':id')
@ApiResponse({ status: 200, type: InstructorDto })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden' })
@ApiResponse({ status: 404, description: 'Not Found' })
async findOne(@Param('id') id: string) { /* ... */ }
```

**After** (automatic error documentation):

```typescript
@Get(':id')
@ApiCrudResponses(InstructorDto) // All responses auto-generated
async findOne(@Param('id') id: string) { /* ... */ }
```

## 🛠️ Integration with Your Existing Code

This package is designed to work seamlessly with your current:

- ✅ GlobalExceptionFilter error structure
- ✅ AbstractEntity base class
- ✅ UUID v7 primary keys
- ✅ Fastify platform
- ✅ TypeORM entities
- ✅ Existing validation patterns

## 📈 Next Steps

1. Start by converting a single DTO using smart field decorators
2. Add response decorators to one controller
3. Apply `@KubbSafe()` to entities causing circular references
4. Integrate the SwaggerEnhancer in your main.ts
5. Verify the generated kubb output is clean and circular-reference free

---

**Result**: Dramatically reduced boilerplate, complete API documentation, and frontend code generators that work flawlessly with your NestJS backend. 🎉
