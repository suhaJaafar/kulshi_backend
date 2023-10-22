import * as Joi from "joi";

export const validationSchema = Joi.object({
  // Postgres
  DATABASE_NAME: Joi.string().default("postgres"),
  DATABASE_USER: Joi.string().default("postgres"),
  DATABASE_PASSWORD: Joi.string().required(),
  DATABASE_PORT: Joi.number().default(5432),
  DATABASE_HOST: Joi.string().required(),
  // Redis
  REDIS_HOST: Joi.string().required(),
  REDIS_PASSWORD: Joi.string().required(),
  REDIS_PORT: Joi.number().default(6379),
});
