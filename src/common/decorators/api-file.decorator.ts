import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiProperty } from '@nestjs/swagger';

export function ApiFile(
    fieldName = 'file',
    required = true,
    maxCount = 1,
) {
    return applyDecorators(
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
    );
}

// DTO for multiple file uploads - works best with Swagger UI
export class MultipleFilesUploadDto {
    @ApiProperty({
        type: 'array',
        items: {
            type: 'string',
            format: 'binary',
        },
        description: 'Select multiple files to upload (images supported)',
        maxItems: 5,
        minItems: 1,
    })
    files: any[];
}