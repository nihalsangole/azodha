import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, AuditLog, AuditLogService } from '@app/common';
import doctorDatabaseConfig from '@app/common/config/doctor-database.config';
import { DoctorController } from './doctor.controller';
import { DoctorService } from './doctor.service';
import { DoctorRepository } from './doctor.repository';
import { Doctor } from './entities/doctor.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig, doctorDatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(doctorDatabaseConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('doctorDatabase.host'),
        port: configService.get<number>('doctorDatabase.port'),
        username: configService.get<string>('doctorDatabase.username'),
        password: configService.get<string>('doctorDatabase.password'),
        database: configService.get<string>('doctorDatabase.database'),
        entities: [Doctor, AuditLog],
        synchronize: configService.get<boolean>('doctorDatabase.synchronize'),
        logging: configService.get<boolean>('doctorDatabase.logging'),
      }),
    }),
    TypeOrmModule.forFeature([Doctor, AuditLog]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
  controllers: [DoctorController],
  providers: [DoctorService, DoctorRepository, AuditLogService],
  exports: [DoctorService],
})
export class DoctorModule {}

