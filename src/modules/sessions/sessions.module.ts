import { Module, forwardRef } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { StorageModule } from '../../common/services/storage/storage.module'
import { ProgramsModule } from '../programs/programs.module'
import { UploadsModule } from '../uploads/uploads.module'
import { SessionController } from './controllers/session.controller'
import { SessionEntity } from './entities/session.entity'
import { SessionRepository } from './repositories/session.repository'
import { SessionService } from './services/session.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([SessionEntity]),
    forwardRef(() => ProgramsModule),
    UploadsModule,
    StorageModule,
  ],
  controllers: [SessionController],
  providers: [SessionRepository, SessionService],
  exports: [SessionRepository, SessionService],
})
export class SessionsModule { }
