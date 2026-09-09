# Food Forward — Backend API

REST API for **Food Forward** (FoodLink) — a platform that connects hotels and events holding surplus food with NGOs and volunteers who distribute it to communities in need, reducing food waste along the way.

Built with **Express + TypeScript + MongoDB**, featuring JWT authentication, role-based access control, real-time updates, and production-grade security. This is the backend for the [Food Forward Flutter app](https://github.com/shayanAmarAli/Food-forward-frontend-Flutter-dart).

🔗 **Live:** https://food-forward-backend.vercel.app

## ✨ Features

- 🔐 JWT authentication with bcrypt password hashing
- 👥 Role-based access control — **Hotels**, **Events**, **NGOs**, and **Personal** users
- 🍲 Full food-request lifecycle — create, discover nearby, accept, and complete donations
- ⚡ Real-time updates via **Socket.IO** and **Pusher**
- 🔔 Push notifications through **Firebase Cloud Messaging**
- 🛡️ Hardened with Helmet, CORS, rate limiting, Mongo sanitization, and XSS protection
- ✅ Request validation with express-validator
- 🧪 Test suite with Jest, Supertest, and an in-memory MongoDB

## 🛠️ Tech Stack

**Node.js · Express · TypeScript · MongoDB (Mongoose) · Socket.IO · Pusher · Firebase Admin · JWT · Jest**

## 🏗️ Project Structure

```
src/
├── config/        # Environment & app configuration
├── controllers/   # Request handlers
├── middlewares/   # Auth, error handling, security
├── models/        # Mongoose schemas
├── routes/        # API route definitions
├── services/      # Business logic
├── validators/    # Input validation rules
├── types/         # Shared TypeScript types
├── utils/         # Helpers
├── app.ts         # Express app setup
└── server.ts      # Server entry point
api/index.ts       # Vercel serverless entry
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation
```bash
git clone https://github.com/shayanAmarAli/Food-forward-backend.git
cd Food-forward-backend
npm install
```

### Environment
Create a `.env` file in the project root:
```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://localhost:27017/food-forward
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=*
PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=us2
```
> Firebase Admin service-account credentials are also required for push notifications.

### Run
```bash
npm run dev     # start in development (ts-node)
npm run build   # compile TypeScript to dist/
npm start       # run the compiled build
```

## 📡 API Reference

### Auth — `/api/auth`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/signup` | Register a new user | — |
| POST | `/login` | Log in and receive a token | — |
| POST | `/logout` | Log out | ✅ |
| GET | `/me` | Get the current user | ✅ |
| PATCH | `/fcmToken` | Update the FCM push token | ✅ |

### Food Requests — `/api/food`
All routes require authentication.
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/` | Create a food request | Hotels, Events |
| GET | `/nearby` | List nearby food requests | NGOs, Personal |
| POST | `/:id/accept` | Accept a request | NGOs, Personal |
| GET | `/my-posts` | Requests you posted | Hotels, Events |
| GET | `/my-accepted` | Requests you accepted | NGOs, Personal |
| GET | `/my-statistics` | Your acceptance stats | NGOs, Personal |
| PATCH | `/:id/complete` | Mark a request complete | NGOs, Personal |

## 🧪 Testing
```bash
npm test
```

## ☁️ Deployment
Configured for **Vercel** serverless deployment via `api/index.ts` and `vercel.json`.

## 🔗 Related
- [Food Forward — Flutter app](https://github.com/shayanAmarAli/Food-forward-frontend-Flutter-dart)

## 👤 Author
**Shayan** — [LinkedIn](https://www.linkedin.com/in/shayan-ali-984b00281) · shayanamaralie@gmail.com
