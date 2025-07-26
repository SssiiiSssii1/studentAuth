import { StorageModule } from '@common/services'
import { ProgramEntity } from '@modules/programs/entities/program.entity'
import { ProgramRepository } from '@modules/programs/repositories/program.repository'
import { SessionMaterialEntity } from '@modules/session-materials/entities/session-material.entity'
import { SessionMaterialRepository } from '@modules/session-materials/repositories/session-material.repository'
import { SessionMaterialService } from '@modules/session-materials/services/session-material.service'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { FileLibraryController } from './controllers/file-library.controller'
import { UploadController } from './controllers/upload.controller'
import { UploadEntity } from './entities/upload.entity'
import { UploadRepository } from './repositories/upload.repository'
import {
  DocumentUploadService,
  GraphicDesignUploadService,
  ImageUploadService,
  UnifiedUploadService,
} from './services'
import { FileLibraryService } from './services/file-library.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([UploadEntity, ProgramEntity, SessionMaterialEntity, SessionEntity]),
    StorageModule,
  ],
  controllers: [UploadController, FileLibraryController],
  providers: [
    UploadRepository,
    ProgramRepository,
    SessionMaterialRepository,
    SessionMaterialService,
    SessionRepository,
    ImageUploadService,
    DocumentUploadService,
    GraphicDesignUploadService,
    UnifiedUploadService,
    FileLibraryService,
  ],
  exports: [
    UploadRepository,
    ImageUploadService,
    DocumentUploadService,
    GraphicDesignUploadService,
    UnifiedUploadService,
    FileLibraryService,
  ],
})
export class UploadsModule { }
