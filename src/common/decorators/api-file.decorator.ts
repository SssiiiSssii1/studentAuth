import { applyDecorators } from '@nestjs/common'
import { ApiBody, ApiConsumes, ApiProperty } from '@nestjs/swagger'

export function ApiFile(fieldName = 'file', required = true, maxCount = 1) {
    return applyDecorators(
        ApiConsumes('multipart/form-data'),
        ApiBody({
            schema: {
                type: 'object',
                required: required ? [fieldName] : [],
                properties: {
                    [fieldName]: {
                        type: 'string',
                        format: 'binary',
                        description: maxCount === 1 ? 'File to upload' : 'Files to upload',
                    },
                },
            },
        }),
    )
}

// Enhanced ApiFile decorator that includes additional form fields
export function ApiFileWithFields(
    fileField = 'file',
    additionalFields: Record<string, any> = {},
    required = true,
) {
    const properties: Record<string, any> = {
        [fileField]: {
            type: 'string',
            format: 'binary',
            description: 'File to upload',
        },
        ...additionalFields,
    }

    const requiredFields = required ? [fileField] : []

    return applyDecorators(
        ApiConsumes('multipart/form-data'),
        ApiBody({
            schema: {
                type: 'object',
                required: requiredFields,
                properties,
            },
        }),
    )
}

// DTO for multiple file uploads - works best with Swagger UI
export class MultipleFilesUploadDto {
    @ApiProperty({
        type: 'array',
        items: {
            type: 'string',
            format: 'binary',
        },
        description:
            'Select multiple files to upload (supports images, documents, and 3D assets)',
        maxItems: 10,
        minItems: 1,
    })
    files: Express.Multer.File[]
}

// DTO for single file upload with metadata
export class SingleFileUploadDto {
    @ApiProperty({
        type: 'string',
        format: 'binary',
        description: 'File to upload',
    })
    file: Express.Multer.File
}
