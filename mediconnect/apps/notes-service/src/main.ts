import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { NotesModule } from './notes.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PhiSafeExceptionFilter } from '@app/common';

async function bootstrap() {
  console.log('starting notes service');
  const logger = new Logger('NotesService');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotesModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 5004,
      },
    },
  );
  console.log('notes service microservice created');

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
  logger.log('Notes Service running on TCP port 3004');
  console.log('notes service running succesfully on 3004');
}

bootstrap();
