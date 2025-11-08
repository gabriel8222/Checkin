import * as Joi from 'joi';

const schema = Joi.object({
  PORT: Joi.number().default(3001),
  DATABASE_URL: Joi.string().required(),
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  REDIS_PASSWORD: Joi.string().optional(),
  RABBITMQ_URL: Joi.string().default('amqp://localhost:5672'),
  SESSION_TIMEOUT_MINUTES: Joi.number().default(30),
  CORS_ORIGINS: Joi.string().default('*'),
  JWT_SECRET: Joi.string().default('default-secret-change-in-production'),
  JWT_EXPIRES_IN: Joi.string().default('24h'),
});

export const validate = (config: Record<string, any>) => {
  const { error, value } = schema.validate(config, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    throw new Error(`Config validation error: ${error.message}`);
  }

  return value;
};
