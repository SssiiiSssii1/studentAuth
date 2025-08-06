import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManagementEntity } from './entities/management.entity';
import { ManagementService } from './services/management.service';
import { InstructorService } from './services/instructor.service';
import { ManagementRepository } from './repositories/management.repository';
import { InstructorController } from './controllers/instructor.controller';

@Module({
    imports: [TypeOrmModule.forFeature([ManagementEntity])],
    providers: [ManagementService, InstructorService, ManagementRepository],
    controllers: [InstructorController],
    exports: [ManagementService, InstructorService, ManagementRepository],
})
export class ManagementModule { }