import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { StorageModule } from '../../common/services/storage/storage.module'
import { SessionsModule } from '../sessions/sessions.module'
import { SessionMaterialController } from './controllers/session-material.controller'
import { SessionMaterialEntity } from './entities/session-material.entity'
import { SessionMaterialRepository } from './repositories/session-material.repository'
import { SessionMaterialService } from './services/session-material.service'
import { UploadsModule } from '../uploads/uploads.module'

@Module({
  imports: [
    TypeOrmModule.forFeature([SessionMaterialEntity]),
    SessionsModule,
    StorageModule,
    UploadsModule
  ],
  controllers: [SessionMaterialController],
  providers: [SessionMaterialRepository, SessionMaterialService],
  exports: [SessionMaterialRepository, SessionMaterialService],
})
export class SessionMaterialsModule { }
