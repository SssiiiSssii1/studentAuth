import { ApiProperty } from '@nestjs/swagger';

export class UploadImageResponseDto {
    @ApiProperty({
        example: 'https://storage.example.com/profile-images/user-123.jpg',
        description: 'The URL of the uploaded image',
    })
    imageUrl: string;
}

export class UploadImagesResponseDto {
    @ApiProperty({
        example: ['https://storage.example.com/profile-images/user-123-1.jpg', 'https://storage.example.com/profile-images/user-123-2.jpg'],
        description: 'Array of URLs of the uploaded images',
        type: [String],
    })
    imageUrls: string[];
} 