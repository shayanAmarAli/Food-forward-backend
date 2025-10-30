// Root catch-all handler for all routes
import mongoose from 'mongoose';
// @ts-ignore - importing compiled JS
import app from '../dist/app';

// cache the connection across hot/cold starts
let isConnected = false as boolean;

export default async function handler(req: any, res: any) {
  if (!isConnected) {
    await mongoose.connect(process.env.MONGO_URI as string);
    isConnected = true;
    console.log('[Vercel] Connected to MongoDB');
  }

  // Delegate the request to Express
  return app(req, res);
}

