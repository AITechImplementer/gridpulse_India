"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const logger = new common_1.Logger('Bootstrap');
    app.enableCors({ origin: '*' });
    app.useGlobalPipes(new common_1.ValidationPipe({ transform: true, whitelist: true }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('GridPulse India API')
        .setDescription('Predictive Green-Charging API for EV Owners')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    const swaggerPath = 'api-docs';
    app.use(`/${swaggerPath}`, (req, res, next) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store');
        next();
    });
    swagger_1.SwaggerModule.setup(swaggerPath, app, document, {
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
//# sourceMappingURL=main.js.map