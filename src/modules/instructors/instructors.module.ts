import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstructorController } from './controllers/instructor.controller';
import { InstructorEntity } from './entities/instructor.entity';
import { InstructorRepository } from './repositories/instructor.repository';
import { InstructorService } from './services/instructor.service';
import { DatabaseModule } from '@src/database/db.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InstructorEntity]),
    DatabaseModule,
  ],
  controllers: [InstructorController],
  providers: [InstructorRepository, InstructorService],
  exports: [InstructorRepository, InstructorService],
})
export class InstructorsModule { }
