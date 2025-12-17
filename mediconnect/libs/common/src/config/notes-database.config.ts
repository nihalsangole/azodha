import { registerAs } from '@nestjs/config';

export default registerAs('notesDatabase', () => ({
  type: 'postgres' as const,
  host: process.env.NOTES_DB_HOST || 'localhost',
  port: parseInt(process.env.NOTES_DB_PORT, 10) || 5432,
  username: process.env.NOTES_DB_USERNAME || 'mediconnect',
  password: process.env.NOTES_DB_PASSWORD || 'mediconnect_password',
  database: process.env.NOTES_DB_DATABASE || 'mediconnect_notes_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
}));

