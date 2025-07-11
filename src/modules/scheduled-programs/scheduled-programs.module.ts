import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ScheduledProgramEntity } from './entities/scheduled-program.entity'
import { ScheduledProgramRepository } from './repositories/scheduled-program.repository'

@Module({
  imports: [TypeOrmModule.forFeature([ScheduledProgramEntity])],
  providers: [ScheduledProgramRepository],
  exports: [ScheduledProgramRepository],
})
export class ScheduledProgramsModule { }
