import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production');
}

export const env = {
  nodeEnv,

  port: Number(process.env.PORT || 3000),

  databaseFile:
    process.env.DATABASE_FILE ||
    (nodeEnv === 'test' ? ':memory:' : './data/eventpulse.json'),

  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',

  corsOrigin: process.env.CORS_ORIGIN || '*'
};