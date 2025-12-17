import { NestFactory } from '@nestjs/create';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiGatewayModule } from './api-gateway.module';
import { PhiSafeExceptionFilter } from '@app/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  console.log('starting api gateway...');
  const logger = new Logger('ApiGateway');
  const app = await NestFactory.create(ApiGatewayModule);
  console.log('app created');

  const configService = app.get(ConfigService);

  // security headers
  app.use(helmet());
  console.log('helmet configured');

  // cors
  const corsOrigin = configService.get<string>('CORS_ORIGIN') || 'http://localhost:4200';
  console.log('cors origin', corsOrigin);
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  console.log('validation pipe configured');

  // exception filter
  app.useGlobalFilters(new PhiSafeExceptionFilter());
  console.log('exception filter configured');

  // swagger documentation
  console.log('setting up swagger');
  const config = new DocumentBuilder()
    .setTitle('MediConnect API Gateway')
    .setDescription(
      'Enterprise Healthcare Platform - Secure API for patient appointment and clinical notes management',
    )
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Enter JWT token',
    })
    .addTag('Authentication', 'User authentication endpoints')
    .addTag('Patients', 'Patient management')
    .addTag('Doctors', 'Doctor management')
    .addTag('Appointments', 'Appointment scheduling')
    .addTag('Clinical Notes', 'Clinical notes (PHI-protected)')
    .addTag('Health', 'Health checks and monitoring')
    .setContact(
      'MediConnect Support',
      'https://mediconnect.example.com',
      'support@mediconnect.example.com',
    )
    .setLicense('UNLICENSED', '')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'MediConnect API Documentation',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  });
  console.log('swagger setup complete');

  const port = configService.get<number>('PORT') || 5000;
  console.log('listening on port', port);
  await app.listen(port);
  console.log('server started');

  logger.log(`MediConnect API Gateway running on port ${port}`);
  logger.log(`API Documentation: http://localhost:${port}/api/docs`);
  logger.log(`Healthcare Platform Ready`);
  console.log('api gateway started succesfully');
}

bootstrap();

