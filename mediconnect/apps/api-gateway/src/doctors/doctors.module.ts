import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DoctorsController } from './doctors.controller';
import { DoctorsService } from './doctors.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'DOCTOR_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.DOCTOR_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.DOCTOR_SERVICE_PORT, 10) || 3002,
        },
      },
    ]),
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService],
  exports: [DoctorsService],
})
export class DoctorsModule {}
