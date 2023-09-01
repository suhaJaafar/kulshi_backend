import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

const backendUrl = process.env.PLATFORM_BACKEND ?? 'https://api.kulshiapp.com';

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
    .addServer(backendUrl, 'development')
    .addTag('Authentication', 'Authentication APIs')
    .addTag('Google Accounts', 'Google accounts used to authenticate')
    .addTag('Phone Accounts', 'Google accounts used to authenticate')
    .addTag('Categories', 'Categories for grouping services and shops')
    .addTag('Health', 'Health check endpoint')
    .addTag('Images', 'Images uploaded to the platform')
    .addTag('Users', 'Users of the platform')
    .addTag('Shops', 'Shops registered on the platform')
    .addTag('Banners', 'Banners displayed on the platform')
    .addTag('Archives', 'Archives of the platform (e.g. terms of service)')
    .addTag('Opening Hours', 'Opening Hours for shops of the platform')
    .addTag(
      'Phone Numbers',
      'Phone Numbers for users and shops of the platform',
    )
    .addTag('Services', 'Services for shop')
    .addTag('Units', 'Units of the platform')
    .addTag('Bundles', 'Bundles of services')
    .addTag('Search', 'Platform search engine')
    .addTag('Geolocation', 'Geolocation of users and shops')
    .addBearerAuth();

  if (process.env.NODE_ENV === 'development') {
    config.addTag('Seeder', 'Database seeder of the platform');
  }

  const document = SwaggerModule.createDocument(app, config.build());

  SwaggerModule.setup('/swagger', app, document, {
    explorer: false,
    jsonDocumentUrl: '/swagger/api-docs.json',
    customSiteTitle: 'Kulshi API',
    swaggerOptions: { docExpansion: 'none' },
  });
}
