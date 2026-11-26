import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.middleware.js';
import { apiLimiter } from './middleware/rateLimiter.middleware.js';

const app = express()
// Behind a proxy (Render, Nginx, etc.) so rate limiting sees the real IP
if (env.isProduction) app.set('trust proxy', 1);
app.use(helmet())
app.use(cors({
  origin: env.clientUrl,
  credentials: true
}))
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.use('/api/v1', apiLimiter, routes)

app.use(notFound);
app.use(errorHandler);

export default app