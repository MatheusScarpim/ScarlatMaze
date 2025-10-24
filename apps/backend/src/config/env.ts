import 'dotenv/config';

const parseBoolean = (value: string | undefined, fallback: boolean) => {
  if (value === undefined) {
    return fallback;
  }

  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
};

const parseNumber = (value: string | undefined, fallback: number) => {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseNumber(process.env.PORT, 4000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/sorri-community',
  jwtSecret: process.env.JWT_SECRET ?? 'change-me-in-production',
  jwtExpiresInHours: parseNumber(process.env.JWT_EXPIRES_IN_HOURS, 24),
  evaluationTokenTtlHours: parseNumber(process.env.EVALUATION_TOKEN_TTL_HOURS, 72),
  basePublicUrl: process.env.PUBLIC_BASE_URL ?? 'http://localhost:4000',
  appUrl: process.env.APP_URL ?? 'http://localhost:5173',
  smtp: {
    host: process.env.SMTP_HOST ?? 'smtp.example.com',
    port: parseNumber(process.env.SMTP_PORT, 587),
    secure: parseBoolean(process.env.SMTP_SECURE, false),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'avaliacoes@sorri.com.br'
  }
};

export default env;
