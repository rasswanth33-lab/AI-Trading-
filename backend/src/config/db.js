import mongoose from 'mongoose';
import { env } from './env.js';

let hasLoggedFallback = false;

export async function connectDatabase() {
  if (!env.mongoUri) {
    if (!hasLoggedFallback) {
      console.warn('MongoDB URI not configured. Using in-memory fallback stores.');
      hasLoggedFallback = true;
    }
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('Connected to MongoDB.');
    return true;
  } catch (error) {
    console.warn(`MongoDB connection failed: ${error.message}. Using in-memory fallback stores.`);
    return false;
  }
}
