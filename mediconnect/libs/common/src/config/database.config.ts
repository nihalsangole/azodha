import { registerAs } from '@nestjs/config';

// API Gateway Database - Users & Audit Logs
export default registerAs('database', () => ({
  type: 'postgres' as const,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'mediconnect',
  password: process.env.DB_PASSWORD || 'mediconnect_password',
  database: process.env.DB_DATABASE || 'mediconnect_gateway_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
}));

