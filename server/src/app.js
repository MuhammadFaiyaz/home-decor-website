import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import routes from './routes/index.js';

const app = express()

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

app.use('/api/v1', routes)

app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.originalUrl}`
  })
})

app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.isOperational ? err.message : 'Something went wrong',
    ...(err.errors && { errors: err.errors }),
  });
})

export default app