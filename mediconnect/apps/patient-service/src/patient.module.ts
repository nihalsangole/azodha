import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, AuditLog, AuditLogService } from '@app/common';
import patientDatabaseConfig from '@app/common/config/patient-database.config';
import { PatientController } from './patient.controller';
import { PatientService } from './patient.service';
import { PatientRepository } from './patient.repository';
import { Patient } from './entities/patient.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig, patientDatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(patientDatabaseConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('patientDatabase.host'),
        port: configService.get<number>('patientDatabase.port'),
        username: configService.get<string>('patientDatabase.username'),
        password: configService.get<string>('patientDatabase.password'),
        database: configService.get<string>('patientDatabase.database'),
        entities: [Patient, AuditLog],
        synchronize: configService.get<boolean>('patientDatabase.synchronize'),
        logging: configService.get<boolean>('patientDatabase.logging'),
      }),
    }),
    TypeOrmModule.forFeature([Patient, AuditLog]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
  controllers: [PatientController],
  providers: [PatientService, PatientRepository, AuditLogService],
  exports: [PatientService],
})
export class PatientModule {}

