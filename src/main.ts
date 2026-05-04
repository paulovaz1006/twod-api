import './patch-crypto';

import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ValidationPipe } from '@nestjs/common';
import { EnviromentsService } from './modules/enviroments/enviroments.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Obter configuração de CORS do serviço de ambientes
  const enviromentsService = app.get(EnviromentsService);
  const corsOrigins = enviromentsService.getCorsOrigins();

  // Configuração do CORS para permitir acesso do painel
  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: '*',
    // credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('TwoD - Api')
    .setDescription('API docs')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  await app.listen(process.env.PORT ?? 8080);
}
bootstrap();
