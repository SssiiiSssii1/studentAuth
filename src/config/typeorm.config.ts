import { DataSource } from 'typeorm';
import { AdminEntity } from '../Modules/Admin/Domian/Entities/admin.entity';
import { RefreshTokenEntity } from '../Modules/RefreshToken/Domain/Enities/refreshToken.enitiy';

export const AppDataSource = new DataSource({
  type: 'postgres',
  username: 'postgres',
  password: 'medomedo22',
  host: 'localhost',
  database: 'Krakenz',
  entities: [AdminEntity, RefreshTokenEntity],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
