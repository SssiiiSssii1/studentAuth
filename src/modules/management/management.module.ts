import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManagementEntity } from './entities/management.entity';
import { ManagementService } from './services/management.service';
import { ManagementRepository } from './repositories/management.repository';

@Module({
    imports: [TypeOrmModule.forFeature([ManagementEntity])],
    providers: [ManagementService, ManagementRepository],
    exports: [ManagementService, ManagementRepository],
})
export class ManagementModule { }