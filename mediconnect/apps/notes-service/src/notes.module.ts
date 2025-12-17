import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, AuditLog, AuditLogService } from '@app/common';
import notesDatabaseConfig from '@app/common/config/notes-database.config';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { NotesRepository } from './notes.repository';
import { ClinicalNote } from './entities/clinical-note.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig, notesDatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(notesDatabaseConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('notesDatabase.host'),
        port: configService.get<number>('notesDatabase.port'),
        username: configService.get<string>('notesDatabase.username'),
        password: configService.get<string>('notesDatabase.password'),
        database: configService.get<string>('notesDatabase.database'),
        entities: [ClinicalNote, AuditLog],
        synchronize: configService.get<boolean>('notesDatabase.synchronize'),
        logging: configService.get<boolean>('notesDatabase.logging'),
      }),
    }),
    TypeOrmModule.forFeature([ClinicalNote, AuditLog]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
  controllers: [NotesController],
  providers: [NotesService, NotesRepository, AuditLogService],
  exports: [NotesService],
})
export class NotesModule {}

