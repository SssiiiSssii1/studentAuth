import { AbstractRepository } from '@common/abstract'
import { FileCategory, UploadEntityType, UploadStatus } from '@common/enums'
import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { UploadEntity } from '../entities/upload.entity'

@Injectable()
export class UploadRepository extends AbstractRepository<UploadEntity> {
  constructor(private dataSource: DataSource) {
    super(UploadEntity, dataSource.createEntityManager())
  }

  async findByHash(hash: string): Promise<UploadEntity | null> {
    return this.findOne({
      where: { file_hash: hash, status: UploadStatus.VALIDATED },
    })
  }

  async findByEntityAndField(
    entityType: UploadEntityType,
    entityId: string,
    programField?: string,
  ): Promise<UploadEntity[]> {
    const where: any = {
      entity_type: entityType,
      entity_id: entityId,
      status: UploadStatus.VALIDATED,
    }

    if (programField) {
      where.program_field = programField
    }

    return this.find({ where })
  }

  async incrementUsageCount(id: string): Promise<void> {
    await this.createQueryBuilder()
      .update(UploadEntity)
      .set({ usage_count: () => 'usage_count + 1' })
      .where('id = :id', { id })
      .execute()
  }

  async getStatsByCategory(): Promise<
    Array<{ category: FileCategory; count: number; total_size: string }>
  > {
    return this.createQueryBuilder('upload')
      .select('upload.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(upload.file_size)', 'total_size')
      .where('upload.status = :status', { status: UploadStatus.VALIDATED })
      .groupBy('upload.category')
      .getRawMany()
  }

  async findDuplicatesByHash(hash: string, excludeId?: string): Promise<UploadEntity[]> {
    const queryBuilder = this.createQueryBuilder('upload')
      .where('upload.file_hash = :hash', { hash })
      .andWhere('upload.status = :status', { status: UploadStatus.VALIDATED })

    if (excludeId) {
      queryBuilder.andWhere('upload.id != :excludeId', { excludeId })
    }

    return queryBuilder.getMany()
  }

  async cleanupPendingUploads(olderThanHours = 24): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setHours(cutoffDate.getHours() - olderThanHours)

    const result = await this.createQueryBuilder()
      .delete()
      .from(UploadEntity)
      .where('status = :status', { status: UploadStatus.PENDING })
      .andWhere('uploaded_at < :cutoffDate', { cutoffDate })
      .execute()

    return result.affected || 0
  }

  async findDuplicatesByHashes(hashes: string[]): Promise<UploadEntity[]> {
    if (hashes.length === 0) return []

    return this.createQueryBuilder('upload')
      .where('upload.file_hash IN (:...hashes)', { hashes })
      .andWhere('upload.status = :status', { status: UploadStatus.VALIDATED })
      .getMany()
  }

  async findCrossEntityDuplicates(): Promise<
    Array<{
      file_hash: string
      count: number
      files: UploadEntity[]
    }>
  > {
    const duplicateHashes = await this.createQueryBuilder('upload')
      .select('upload.file_hash', 'file_hash')
      .addSelect('COUNT(*)', 'count')
      .where('upload.status = :status', { status: UploadStatus.VALIDATED })
      .andWhere('upload.file_hash IS NOT NULL')
      .groupBy('upload.file_hash')
      .having('COUNT(*) > 1')
      .getRawMany()

    const result = []
    for (const duplicate of duplicateHashes) {
      const files = await this.findDuplicatesByHash(duplicate.file_hash)
      result.push({
        file_hash: duplicate.file_hash,
        count: parseInt(duplicate.count),
        files,
      })
    }

    return result
  }

  async findOrphanedDuplicates(): Promise<UploadEntity[]> {
    return this.createQueryBuilder('upload')
      .where('upload.file_hash IS NULL')
      .andWhere('upload.status = :status', { status: UploadStatus.VALIDATED })
      .andWhere(
        'NOT EXISTS (SELECT 1 FROM uploads u2 WHERE u2.file_path = upload.file_path AND u2.file_hash IS NOT NULL)',
      )
      .getMany()
  }

  async getDuplicateStatistics(): Promise<{
    totalFiles: number
    uniqueFiles: number
    duplicateGroups: number
    duplicateFiles: number
    savedStorage: number
  }> {
    const totalFiles = await this.count({
      where: { status: UploadStatus.VALIDATED },
    })

    const uniqueHashes = await this.createQueryBuilder('upload')
      .select('COUNT(DISTINCT upload.file_hash)', 'count')
      .where('upload.status = :status', { status: UploadStatus.VALIDATED })
      .andWhere('upload.file_hash IS NOT NULL')
      .getRawOne()

    const duplicateGroups = await this.createQueryBuilder('upload')
      .select('upload.file_hash')
      .where('upload.status = :status', { status: UploadStatus.VALIDATED })
      .andWhere('upload.file_hash IS NOT NULL')
      .groupBy('upload.file_hash')
      .having('COUNT(*) > 1')
      .getCount()

    const duplicateFiles = await this.createQueryBuilder('upload')
      .select('COUNT(*)', 'count')
      .where('upload.status = :status', { status: UploadStatus.VALIDATED })
      .andWhere('upload.file_hash IS NOT NULL')
      .andWhere(
        'upload.file_hash IN (SELECT file_hash FROM uploads WHERE status = :status AND file_hash IS NOT NULL GROUP BY file_hash HAVING COUNT(*) > 1)',
        { status: UploadStatus.VALIDATED },
      )
      .getRawOne()

    const savedStorageResult = await this.createQueryBuilder('upload')
      .select('SUM(upload.file_size * (duplicate_count - 1))', 'saved_storage')
      .from(subQuery => {
        return subQuery
          .select('upload.file_size')
          .addSelect('COUNT(*)', 'duplicate_count')
          .from(UploadEntity, 'upload')
          .where('upload.status = :status', { status: UploadStatus.VALIDATED })
          .andWhere('upload.file_hash IS NOT NULL')
          .groupBy('upload.file_hash')
          .having('COUNT(*) > 1')
      }, 'duplicates')
      .getRawOne()

    return {
      totalFiles,
      uniqueFiles: parseInt(uniqueHashes.count) || 0,
      duplicateGroups,
      duplicateFiles: parseInt(duplicateFiles.count) || 0,
      savedStorage: parseInt(savedStorageResult.saved_storage) || 0,
    }
  }
}
