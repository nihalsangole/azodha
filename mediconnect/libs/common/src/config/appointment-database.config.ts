import { registerAs } from '@nestjs/config';

export default registerAs('appointmentDatabase', () => ({
  type: 'postgres' as const,
  host: process.env.APPOINTMENT_DB_HOST || 'localhost',
  port: parseInt(process.env.APPOINTMENT_DB_PORT, 10) || 5432,
  username: process.env.APPOINTMENT_DB_USERNAME || 'mediconnect',
  password: process.env.APPOINTMENT_DB_PASSWORD || 'mediconnect_password',
  database: process.env.APPOINTMENT_DB_DATABASE || 'mediconnect_appointment_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
}));

