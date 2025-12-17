// Database
export * from './database/database.module';
export * from './database/typeorm.config';

// Config
export * from './config/jwt.config';
export * from './config/database.config';
export { default as patientDatabaseConfig } from './config/patient-database.config';
export { default as doctorDatabaseConfig } from './config/doctor-database.config';
export { default as appointmentDatabaseConfig } from './config/appointment-database.config';
export { default as notesDatabaseConfig } from './config/notes-database.config';

// Entities
export * from './entities/base.entity';
export * from './entities/user.entity';
export * from './entities/audit-log.entity';

// Filters
export * from './filters/phi-safe-exception.filter';

// Guards
export * from './guards/jwt-auth.guard';
export * from './guards/roles.guard';

// Decorators
export * from './decorators/roles.decorator';
export * from './decorators/public.decorator';
export * from './decorators/active-user.decorator';
export * from './decorators/audit.decorator';

// Interceptors
export * from './interceptors/response-transform.interceptor';
export * from './interceptors/correlation-id.interceptor';
export * from './interceptors/audit-log.interceptor';

// Services
export * from './services/bcrypt.service';
export * from './services/audit-log.service';

// Utilities
export * from './utils/phi-sanitizer';
export * from './utils/correlation-id';

