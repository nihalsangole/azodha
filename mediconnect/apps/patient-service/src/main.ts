import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { PatientModule } from './patient.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PhiSafeExceptionFilter } from '@app/common';

async function bootstrap() {
  console.log('starting patient service...');
  const logger = new Logger('PatientService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    PatientModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 5001,
      },
    },
  );
  console.log('patient service microservice created');

  // global validation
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
  logger.log('Patient Service running on TCP port 3001');
  console.log('patient service started on port 3001');
}

bootstrap();
