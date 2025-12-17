import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'PATIENT_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PATIENT_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.PATIENT_SERVICE_PORT, 10) || 3001,
        },
      },
    ]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
