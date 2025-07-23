import { DataSource } from 'typeorm';
import { AdminEntity } from '../modules/Admin/Domian/Entities/admin.entity';
import { Role } from '../modules/Auth/Domain/Enums/role.enum';
import { HashService } from '../common/services/hashing.service';
import { CustomConfigService } from '../common/config/config.service';

export const seedAdmin = async (dataSource: DataSource, hashService: HashService, configService: CustomConfigService) => {
  const adminRepo = dataSource.getRepository(AdminEntity);

  const adminEmail = configService.get('ADMIN_EMAIL', 'admin@example.com');
  const adminFullName = configService.get('ADMIN_FULLNAME', 'System Administrator');
  const adminPassword = configService.get('ADMIN_PASSWORD', 'defaultPassword123!');

  const existing = await adminRepo.findOneBy({ email: adminEmail });
  if (existing) {
    console.log(`Admin with email ${adminEmail} already exists, skipping seeding.`);
    return;
  }

  const hashedPassword = await hashService.hash(adminPassword);

  const admin = adminRepo.create({
    email: adminEmail,
    password: hashedPassword,
    fullName: adminFullName,
    role: Role.ADMIN,
  });

  await adminRepo.save(admin);
  console.log(`Admin seeded successfully ✅`);
  console.log(`Email: ${adminEmail}`);
  console.log(`Name: ${adminFullName}`);
  console.log('Password: [HIDDEN FOR SECURITY]');
};
