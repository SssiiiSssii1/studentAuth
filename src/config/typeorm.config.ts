import { DataSource } from 'typeorm';
import { AdminEntity } from '../modules/Admin/Domian/Entities/admin.entity';
import { RefreshTokenEntity } from '../modules/RefreshToken/Domain/Enities/refreshToken.enitiy';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Krakenz',
  entities: [AdminEntity, RefreshTokenEntity],
  migrations: ['src/migrations/*.ts'],
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
});
