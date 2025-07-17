import { AppDataSource } from '../config/typeorm.config'
import { seedAdmin } from './admin.seeder';

const runSeed = async () => {
    try {
        await AppDataSource.initialize();
        console.log('📦 Database connected');

        await seedAdmin(AppDataSource);

        await AppDataSource.destroy();
        console.log('🌱 Seeding finished');
    } catch (error) {
        console.error('❌ Seeding error:', error);
    }
};

runSeed();
