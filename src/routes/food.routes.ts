import express from 'express';
import * as foodController from '../controllers/food.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';

const router = express.Router();

// Protect all routes
router.use(protect);

// Create food request - only hotels and events can create
router.post(
  '/',
  restrictTo('hotel', 'event'),
  foodController.createFoodRequest
);

// Get nearby food requests - NGOs and Personal can see
router.get(
  '/nearby',
  restrictTo('ngo', 'personal'),
  foodController.getNearbyFoodRequests
);

// Accept food request - NGOs and Personal can accept
router.post(
  '/:id/accept',
  restrictTo('ngo', 'personal'),
  foodController.acceptFoodRequest
);

// Get my posts - hotels and events can see their posts
router.get(
  '/my-posts',
  restrictTo('hotel', 'event'),
  foodController.getMyPosts
);

// Get my accepted requests - NGOs and Personal can see their accepted requests
router.get(
  '/my-accepted',
  restrictTo('ngo', 'personal'),
  foodController.getMyAcceptedRequests
);

// Get my statistics - NGOs and Personal can view their acceptance statistics
router.get(
  '/my-statistics',
  restrictTo('ngo', 'personal'),
  foodController.getMyStatistics
);

// Mark request as completed - NGOs and Personal who accepted can complete
router.patch(
  '/:id/complete',
  restrictTo('ngo', 'personal'),
  foodController.markRequestAsCompleted
);

export default router;