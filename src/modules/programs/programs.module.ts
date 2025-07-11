import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ProgramEntity } from './entities/program.entity'
import { ProgramRepository } from './repositories/program.repository'

@Module({
  imports: [TypeOrmModule.forFeature([ProgramEntity])],
  providers: [ProgramRepository],
  exports: [ProgramRepository],
})
export class ProgramsModule { }
