import { StorageModule } from '@common/services/storage/storage.module'
import { SessionMaterialsModule } from '@modules/session-materials/session-materials.module'
import { SessionsModule } from '@modules/sessions/sessions.module'
import { TagsModule } from '@modules/tags/tags.module'
import { UploadEntity } from '@modules/uploads/entities/upload.entity'
import { UploadRepository } from '@modules/uploads/repositories/upload.repository'
import { UploadsModule } from '@modules/uploads/uploads.module'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ProgramController } from './controllers/program.controller'
import { ProgramEntity } from './entities/program.entity'
import { ProgramRepository } from './repositories/program.repository'
import { ProgramService } from './services/program.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([ProgramEntity, UploadEntity]),
    TagsModule,
    SessionsModule,
    SessionMaterialsModule,
    StorageModule,
    UploadsModule,
  ],
  controllers: [ProgramController],
  providers: [ProgramRepository, ProgramService, UploadRepository],
  exports: [ProgramRepository, ProgramService],
})
export class ProgramsModule { }
