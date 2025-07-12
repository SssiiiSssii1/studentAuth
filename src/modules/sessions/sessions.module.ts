import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ProgramsModule } from '../programs/programs.module'
import { SessionController } from './controllers/session.controller'
import { SessionEntity } from './entities/session.entity'
import { SessionRepository } from './repositories/session.repository'
import { SessionService } from './services/session.service'

@Module({
  imports: [TypeOrmModule.forFeature([SessionEntity]), ProgramsModule],
  controllers: [SessionController],
  providers: [SessionRepository, SessionService],
  exports: [SessionRepository, SessionService],
})
export class SessionsModule { }
