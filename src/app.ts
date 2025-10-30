// import express from 'express';
// import mongoose from 'mongoose';
// import cors from 'cors';
// import helmet from 'helmet';
// import rateLimit from 'express-rate-limit';
// import mongoSanitize from 'express-mongo-sanitize';
// import xss from 'xss-clean';
// import { createServer } from 'http';
// import { Server } from 'socket.io';
// import dotenv from 'dotenv';

// import authRoutes from './routes/auth.routes';
// import foodRoutes from './routes/food.routes';

// // Load environment variables
// dotenv.config();

// // Create Express app
// const app = express();

// // Set security HTTP headers
// app.use(helmet());

// // Rate limiting
// const limiter = rateLimit({
//   max: 100, // Limit each IP to 100 requests per windowMs
//   windowMs: 60 * 60 * 1000, // 1 hour
//   message: 'Too many requests from this IP, please try again in an hour!',
// });
// app.use('/api', limiter);

// // Body parser
// app.use(express.json({ limit: '10kb' }));

// // Data sanitization against NoSQL query injection
// app.use(mongoSanitize());

// // Data sanitization against XSS
// app.use(xss());

// // Enable CORS
// app.use(cors({
//   origin: process.env.CORS_ORIGIN,
//   credentials: true,
// }));

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/food', foodRoutes);

// // Error handling middleware
// app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
//   console.error(err.stack);
//   res.status(500).json({
//     status: 'error',
//     message: 'Something went wrong!',
//   });
// });

// // Create HTTP server
// const httpServer = createServer(app);

// // Create Socket.IO server
// const io = new Server(httpServer, {
//   cors: {
//     origin: process.env.CORS_ORIGIN,
//     methods: ['GET', 'POST'],
//     credentials: true,
//   },
// });

// // Socket.IO connection handling
// io.on('connection', (socket) => {
//   console.log('A user connected');

//   socket.on('disconnect', () => {
//     console.log('User disconnected');
//   });
// });

// // Connect to MongoDB
// if (process.env.NODE_ENV !== 'test') {
//   mongoose
//     .connect(process.env.MONGO_URI as string)
//     .then(() => {
//       console.log('Connected to MongoDB');

//       // Start server
//       const port = process.env.PORT || 3000;
//       // Attach error handler to report EADDRINUSE cleanly
//       httpServer.on('error', (err: any) => {
//         if (err && err.code === 'EADDRINUSE') {
//           console.error(`Port ${port} is already in use. Make sure no other process is listening on this port.`);
//           process.exit(1);
//         }
//         console.error('HTTP server error:', err);
//         process.exit(1);
//       });

//       httpServer.listen(port, () => {
//         console.log(`Server is running on port ${port}`);
//       }); 
//     })
//     .catch((error) => {
//       console.error('MongoDB connection error:', error);
//       process.exit(1);
//     });
// } else {
//   // In test mode we don't connect to MongoDB or start the HTTP server here.
//   // Tests will control the DB connection (use mongodb-memory-server) and can import the `app` directly.
//   console.log('NODE_ENV=test - skipping DB connect and server start');
// }

// export default app;

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import foodRoutes from './routes/food.routes';

dotenv.config();

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(mongoSanitize());
app.use(xss());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  })
);

const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!',
});
app.use('/api', limiter);

// Root route handler
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'FoodLink Backend API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      food: '/api/food'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ status: 'error', message: 'Something went wrong!' });
});

// ✅ Export the app — no app.listen() here
export default app;
