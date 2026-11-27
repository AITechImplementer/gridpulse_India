import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.enableCors({ origin: '*' });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('GridPulse India API')
    .setDescription('Predictive Green-Charging API for EV Owners')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  const swaggerPath = 'api-docs';

  // Prevent caching
  app.use(`/${swaggerPath}`, (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'GridPulse India API',
    customCss: `
      .swagger-ui .topbar { display: none; }
      body { background: #fafafa; }
      .swagger-ui { max-width: 1200px; margin: 0 auto; }
      .swagger-ui .info .title { color: #1a1a1a; font-size: 28px; }
      .swagger-ui .opblock.opblock-get .opblock-summary { border-color: #00C853; }
      .swagger-ui .opblock.opblock-post .opblock-summary { border-color: #2196F3; }
      .swagger-ui .btn.execute { background: #00C853; border-color: #00C853; }
    `,
    swaggerOptions: { layout: 'BaseLayout' },
  });

  await app.listen(3000);
  logger.log('GridPulse India API running on port 3000');
  logger.log('Swagger docs at /api-docs');
}
bootstrap();
