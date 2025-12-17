import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { DoctorModule } from './doctor.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PhiSafeExceptionFilter } from '@app/common';

async function bootstrap() {
  console.log('starting doctor service');
  const logger = new Logger('DoctorService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    DoctorModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 5002,
      },
    },
  );
  console.log('doctor service created');

  // validation pipe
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
  logger.log('Doctor Service running on TCP port 3002');
  console.log('doctor service running on 3002');
}

bootstrap();
