import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Kulshi')
    .setDescription('The Kulshi API description')
    .setVersion('1.0')
    .setExternalDoc('Open API Schema', '/swagger/api-docs.json')
    .addTag('Authentication', 'Authentication APIs')
    .addTag('Accounts', 'Accounts defines ways to authenticate to the platform')
    .addTag('Health', 'Health check endpoint')
    .addTag('Images', 'Images uploaded to the platform')
    .addTag('Users', 'Users of the platform')
    .addOAuth2({
      type: 'oauth2',
      name: 'Google OAuth 2.0',
      description: 'Authenticate with Google OAuth 2.0',
      in: 'cookie',
      flows: {
        implicit: {
          authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
          tokenUrl: 'https://oauth2.googleapis.com/token',
          scopes: {
            'https://www.googleapis.com/auth/userinfo.profile':
              'View your basic profile info',
            'https://www.googleapis.com/auth/userinfo.email':
              'View your email address',
          },
        },
      },
    })
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/swagger', app, document, {
    explorer: false,
    jsonDocumentUrl: '/swagger/api-docs.json',
    urls: [{ name: 'Schema', url: '/swagger/api-docs.json' }],
    customSiteTitle: 'Kulshi API',
    swaggerOptions: { docExpansion: 'none' },
  });
}
