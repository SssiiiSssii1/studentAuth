import { DataSource } from 'typeorm'
import { CustomConfigService } from '@common/config/config.service'
import { HashService } from '@common/services/hashing.service'
import { Role } from '@src/common/enums/role.enum'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'

export const seedAdmin = async (
  dataSource: DataSource,
  hashService: HashService,
  configService: CustomConfigService,
) => {
  const adminRepo = dataSource.getRepository(ManagementEntity)

  const adminEmail = configService.getAdminEmail()
  const adminFullName = configService.getAdminFullName()
  const adminPassword = configService.getAdminPassword()

  const existing = await adminRepo.findOneBy({ email: adminEmail })
  if (existing) {
    console.log(`Admin with email ${adminEmail} already exists, skipping seeding.`)
    return
  }

  const hashedPassword = await hashService.hash(adminPassword)

  const admin = adminRepo.create({
    email: adminEmail,
    password: hashedPassword,
    name: adminFullName,
    role: Role.ADMIN,
    isActive: true
  })

  await adminRepo.save(admin)
  console.log(`Admin seeded successfully ✅`)
  console.log(`Email: ${adminEmail}`)
  console.log(`Name: ${adminFullName}`)
  console.log('Password: [HIDDEN FOR SECURITY]')
}