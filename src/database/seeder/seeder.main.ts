import { config } from 'dotenv'
import { AppDataSource } from '@database/config/typeorm.config'
import { seedAdmin } from './admin.seeder';
import { HashService } from '@common/services/hashing.service';
import { CustomConfigService } from '@common/config/config.service';
import { ConfigService } from '@nestjs/config';

// Load environment variables from .env file
config();

const runSeed = async () => {
    try {
        await AppDataSource.initialize();
        console.log('📦 Database connected');

        // Create service instances
        const hashService = new HashService();
        const configService = new CustomConfigService(new ConfigService());

        await seedAdmin(AppDataSource, hashService, configService);

        await AppDataSource.destroy();
        console.log('🌱 Seeding finished');
    } catch (error) {
        console.error('❌ Seeding error:', error);
    }
};

runSeed();
