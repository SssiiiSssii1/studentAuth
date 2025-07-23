import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TagController } from './controllers/tag.controller'
import { TagEntity } from './entities/tag.entity'
import { TagRepository } from './repositories/tag.repository'
import { TagService } from './services/tag.service'

@Module({
  imports: [TypeOrmModule.forFeature([TagEntity])],
  controllers: [TagController],
  providers: [TagRepository, TagService],
  exports: [TagRepository, TagService],
})
export class TagsModule { }
