import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TagsModule } from '../tags/tags.module'
import { SessionsModule } from '../sessions/sessions.module'
import { SessionMaterialsModule } from '../session-materials/session-materials.module'
import { StorageModule } from '@common/services/storage/storage.module'
import { ProgramController } from './controllers/program.controller'
import { ProgramEntity } from './entities/program.entity'
import { ProgramRepository } from './repositories/program.repository'
import { ProgramService } from './services/program.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([ProgramEntity]),
    TagsModule,
    SessionsModule,
    SessionMaterialsModule,
    StorageModule
  ],
  controllers: [ProgramController],
  providers: [ProgramRepository, ProgramService],
  exports: [ProgramRepository, ProgramService],
})
export class ProgramsModule { }
