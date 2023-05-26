import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Kulshi')
    .setDescription('The Kulshi API description')
    .setVersion('1.0')
    .setExternalDoc('Open API Schema', '/swagger/api-docs.json')
    .setContact(
      'Kulshi team',
      'https://kulshiapp.com/support',
      'info@kulshiapp.com',
    )
    .addServer('http://localhost:3001', 'development')
    .addServer('https://api.kulshiapp.com', 'production')
    .addTag('Authentication', 'Authentication APIs')
    .addTag('Accounts', 'Accounts defines ways to authenticate to the platform')
    .addTag('Health', 'Health check endpoint')
    .addTag('Images', 'Images uploaded to the platform')
    .addTag('Users', 'Users of the platform')
    .addCookieAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('/swagger', app, document, {
    explorer: false,
    jsonDocumentUrl: '/swagger/api-docs.json',
    customSiteTitle: 'Kulshi API',
    swaggerOptions: { docExpansion: 'none' },
  });
}
