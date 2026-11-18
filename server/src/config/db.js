import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

export const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGO_URI, {
      autoIndex: !env.isProduction,
      serverSelectionTimeoutMS: 10000,
    })
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', ()=> {
    console.warn('MongoDB disconnected. Attempting to reconnect...');
  })

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  })
}

export const disconnectDB = async () => {
  await mongoose.connection.close();
};