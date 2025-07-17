import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AdminEntity } from '../Modules/Admin/Domian/Entities/admin.entity';
import { Role } from '../Modules/Auth/Domain/Enums/role.enum';

export const seedAdmin = async (dataSource: DataSource) => {
  const adminRepo = dataSource.getRepository(AdminEntity);

  const existing = await adminRepo.findOneBy({ email: 'admin@example.com' });
  if (existing) {
    console.log('Admin already exists, skipping seeding.');
    return;
  }

  const password = await bcrypt.hash('dfdfdfd', 10);

  const admin = adminRepo.create({
    email: "dfdfdsfs",
    password,
    fullName: "Msaasa",
    role: Role.ADMIN,
  });

  await adminRepo.save(admin);
  console.log('Admin seeded ✅');
};
