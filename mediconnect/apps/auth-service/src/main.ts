import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AuthModule } from './auth.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PhiSafeExceptionFilter } from '@app/common';

async function bootstrap() {
  console.log('starting auth service...');
  const logger = new Logger('AuthService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: 5005,
      },
    },
  );
  console.log('auth service microservice created');

  // global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // global exception filter (PHI-safe)
  app.useGlobalFilters(new PhiSafeExceptionFilter());

  await app.listen();
  logger.log('Auth Service running on TCP port 3005');
  console.log('auth service started succesfully on port 3005');
}

bootstrap();
