import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { SessionMaterialEntity } from './entities/session-material.entity'
import { SessionMaterialRepository } from './repositories/session-material.repository'

@Module({
  imports: [TypeOrmModule.forFeature([SessionMaterialEntity])],
  providers: [SessionMaterialRepository],
  exports: [SessionMaterialRepository],
})
export class SessionMaterialsModule { }
