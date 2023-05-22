import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Kulshi')
    .setDescription('The Kulshi API description')
    .setVersion('1.0')
    .setContact('Yousif Al-Raheem', '', 'yousifalraheem@gmail.com')
    .addTag('Authentication', 'Authentication APIs')
    .addTag('Accounts', 'Accounts defines ways to authenticate to the platform')
    .addTag('Health', 'Health check endpoint')
    .addTag('Images', 'Images uploaded to the platform')
    .addTag('Users', 'Users of the platform')
    // FIXME: Redirect URL is not working. Should be defined in Google Cloud Console
    .addOAuth2({
      type: 'oauth2',
      name: 'google',
      description: 'Use Google OAuth',
      flows: {
        implicit: {
          authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
          scopes: {
            'https://www.googleapis.com/auth/userinfo.profile':
              'View your basic profile info',
            'https://www.googleapis.com/auth/userinfo.email':
              'View your email address',
          },
          tokenUrl: 'https://oauth2.googleapis.com/token',
        },
      },
    })
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      docExpansion: 'none',
    },
  });
}
