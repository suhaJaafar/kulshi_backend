import * as Joi from "joi";

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().default("development"),
  PORT: Joi.number().default(3001),
  // URLs
  PLATFORM_FRONTEND: Joi.string().required(),
  PLATFORM_BACKEND: Joi.string().required(),
  PLATFORM_ADMIN_PANEL: Joi.string().required(),
  // Postgres
  DATABASE_NAME: Joi.string().required(),
  DATABASE_USER: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().required(),
  DATABASE_PORT: Joi.number().required(),
  DATABASE_HOST: Joi.string().required(),
  // Redis
  REDIS_HOST: Joi.string().required(),
  REDIS_PASSWORD: Joi.string().required(),
  REDIS_PORT: Joi.number().required(),
  // JWT
  JWT_SECRET: Joi.string().required(),
  JWT_TOKEN_AUDIENCE: Joi.string().required(),
  JWT_TOKEN_ISSUER: Joi.string().required(),
  JWT_ACCESS_TOKEN_TTL: Joi.string().required(),
  JWT_REFRESH_TOKEN_TTL: Joi.string().required(),
  // FacebookClient
  FACEBOOK_CLIENT_ID: Joi.string().required(),
  FACEBOOK_CLIENT_SECRET: Joi.string().required(),
  // Google
  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_CLIENT_SECRET: Joi.string().required(),
  // Cloudinary
  CLOUDINARY_CLOUD_NAME: Joi.string().required(),
  CLOUDINARY_CLOUD_FOLDER: Joi.string().required(),
  CLOUDINARY_API_KEY: Joi.string().required(),
  CLOUDINARY_API_SECRET: Joi.string().required(),
  // Digital Ocean
  DIGITAL_OCEAN_API_KEY: Joi.string().required(),
  // Admin
  SUPER_USERS: Joi.string().required(),
  // Increase or decrease based on the available host memory (in bytes)
  MEM_LIMIT: Joi.string().required(),
  // Algolia TEST
  ALGOLIA_APP_ID: Joi.string().required(),
  ALGOLIA_API_KEY: Joi.string().required(),
  // Twilio
  TWILIO_ACCOUNT_SID: Joi.string().required(),
  TWILIO_AUTH_TOKEN: Joi.string().required(),
  TWILIO_VERIFY_SERVICE_SID: Joi.string().required(),
  TWILIO_MESSAGING_SERVICE_SID: Joi.string().required(),
  // Session
  SESSION_SECRET: Joi.string().required(),
  // Swagger UI
  SWAGGER_UI_PASSWORD: Joi.string().required(),
  // Apple
  APPLE_CLIENT_ID: Joi.string().required(),
  // Email
  MAIL_USER: Joi.string().required(),
  MAIL_PASSWORD: Joi.string().required(),
});
