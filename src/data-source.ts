import { DataSource } from 'typeorm';
import { config } from 'dotenv';

// Load env: .env.development (dev) ou .env.production, depois .env como fallback
config();
config({ path: `.env.${process.env.NODE_ENV || 'development'}` });

const isLocalhost = (process.env.DB_HOST || 'localhost') === 'localhost';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || process.env.DB_DATABASE || 'twod',
  entities: ['src/entities/**/*.entity.ts'],
  migrations: ['src/migrations/**/*.ts'],
  synchronize: false,
  ssl: isLocalhost ? false : { rejectUnauthorized: false },
  logging: false,
});
