import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TagsModule } from '../tags/tags.module'
import { ProgramController } from './controllers/program.controller'
import { ProgramEntity } from './entities/program.entity'
import { ProgramRepository } from './repositories/program.repository'
import { ProgramService } from './services/program.service'

@Module({
  imports: [TypeOrmModule.forFeature([ProgramEntity]), TagsModule],
  controllers: [ProgramController],
  providers: [ProgramRepository, ProgramService],
  exports: [ProgramRepository, ProgramService],
})
export class ProgramsModule { }
