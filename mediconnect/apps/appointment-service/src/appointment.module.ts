import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { HttpModule } from '@nestjs/axios';
import { jwtConfig, AuditLog, AuditLogService } from '@app/common';
import appointmentDatabaseConfig from '@app/common/config/appointment-database.config';
import { AppointmentController } from './appointment.controller';
import { AppointmentService } from './appointment.service';
import { AppointmentRepository } from './appointment.repository';
import { Appointment } from './entities/appointment.entity';
import { InsuranceService } from './services/insurance.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig, appointmentDatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(appointmentDatabaseConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('appointmentDatabase.host'),
        port: configService.get<number>('appointmentDatabase.port'),
        username: configService.get<string>('appointmentDatabase.username'),
        password: configService.get<string>('appointmentDatabase.password'),
        database: configService.get<string>('appointmentDatabase.database'),
        entities: [Appointment, AuditLog],
        synchronize: configService.get<boolean>('appointmentDatabase.synchronize'),
        logging: configService.get<boolean>('appointmentDatabase.logging'),
      }),
    }),
    TypeOrmModule.forFeature([Appointment, AuditLog]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    HttpModule,
  ],
  controllers: [AppointmentController],
  providers: [
    AppointmentService,
    AppointmentRepository,
    AuditLogService,
    InsuranceService,
  ],
  exports: [AppointmentService],
})
export class AppointmentModule {}

