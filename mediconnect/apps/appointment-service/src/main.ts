import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AppointmentModule } from './appointment.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PhiSafeExceptionFilter } from '@app/common';

async function bootstrap() {
  console.log('starting appointment service');
  const logger = new Logger('AppointmentService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppointmentModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 5003,
      },
    },
  );
  console.log('appointment service microservice created');

  // validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // exception filter
  app.useGlobalFilters(new PhiSafeExceptionFilter());

  await app.listen();
  logger.log('Appointment Service running on TCP port 3003');
  console.log('appointment service started on 3003');
}

bootstrap();
