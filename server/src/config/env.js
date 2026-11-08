import dotenv from 'dotenv';

dotenv.config();

const required = ['CLIENT_URL', 'PORT', 'NODE_ENV','MONGO_URI'];

const missing = required.filter((key)=> !process.env[key])

  if (missing.length>0) {
    console.error(`Missing required environment variable: ${missing.join(", ")}`);
    process.exit(1);
  }

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGO_URI: process.env.MONGO_URI 
};
