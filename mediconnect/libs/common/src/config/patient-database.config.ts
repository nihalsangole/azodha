import { registerAs } from '@nestjs/config';

export default registerAs('patientDatabase', () => ({
  type: 'postgres' as const,
  host: process.env.PATIENT_DB_HOST || 'localhost',
  port: parseInt(process.env.PATIENT_DB_PORT, 10) || 5432,
  username: process.env.PATIENT_DB_USERNAME || 'mediconnect',
  password: process.env.PATIENT_DB_PASSWORD || 'mediconnect_password',
  database: process.env.PATIENT_DB_DATABASE || 'mediconnect_patient_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
}));

