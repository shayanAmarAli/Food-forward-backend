import { Request, Response } from 'express';
import { FoodRequest } from '../models/foodRequest.model';
import { notificationService } from '../services/notification.service';

export const createFoodRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodName, quantity, location, contactNumber } = req.body;

    const foodRequest = await FoodRequest.create({
      foodName,
      quantity,
      location: {
        type: 'Point',
        coordinates: [location.lng, location.lat],
      },
      contactNumber,
      postedBy: req.user?._id,
    });

    // Notify nearby NGO and Personal users via Pusher
    await notificationService.sendNotificationToNearbyNGOs(
      [location.lng, location.lat],
      10, // 10km radius
      'New Food Available',
      `${foodRequest.quantity} of ${foodRequest.foodName} is available nearby`,
      {
        requestId: foodRequest._id.toString(),
      }
    );

    res.status(201).json({
      status: 'success',
      data: {
        foodRequest,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const getNearbyFoodRequests = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { lat, lng, radius = 10 } = req.query;

    if (!lat || !lng) {
      res.status(400).json({
        status: 'error',
        message: 'Please provide lat and lng query parameters',
      });
      return;
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);
    const maxDistance = parseFloat(radius as string) * 1000; // Convert km to meters

    // Validate coordinates
    if (isNaN(latitude) || isNaN(longitude)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid lat or lng parameters. Must be valid numbers.',
      });
      return;
    }

    const foodRequests = await FoodRequest.find({
      status: 'available',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistance,
        },
      },
    }).populate('postedBy', 'name phone');

    res.status(200).json({
      status: 'success',
      results: foodRequests.length,
      data: {
        foodRequests,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const acceptFoodRequest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodRequest = await FoodRequest.findById(req.params.id);

    if (!foodRequest) {
      res.status(404).json({
        status: 'error',
        message: 'Food request not found',
      });
      return;
    }

    if (foodRequest.status !== 'available') {
      res.status(400).json({
        status: 'error',
        message: 'This food request is no longer available',
      });
      return;
    }

    foodRequest.status = 'accepted';
    foodRequest.acceptedBy = req.user?._id;
    await foodRequest.save();

    // Notify the food donor via Pusher
    await notificationService.sendNotificationToUser(
      foodRequest.postedBy.toString(),
      'Food Request Accepted',
      'An NGO/Personal user has accepted your food donation request',
      {
        requestId: foodRequest._id.toString(),
      }
    );

    res.status(200).json({
      status: 'success',
      data: {
        foodRequest,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const getMyPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const foodRequests = await FoodRequest.find({
      postedBy: req.user?._id,
    }).populate('acceptedBy', 'name phone');

    res.status(200).json({
      status: 'success',
      results: foodRequests.length,
      data: {
        foodRequests,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const getMyAcceptedRequests = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodRequests = await FoodRequest.find({
      acceptedBy: req.user?._id,
    }).populate('postedBy', 'name phone');

    res.status(200).json({
      status: 'success',
      results: foodRequests.length,
      data: {
        foodRequests,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const markRequestAsCompleted = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodRequest = await FoodRequest.findById(req.params.id);

    if (!foodRequest) {
      res.status(404).json({
        status: 'error',
        message: 'Food request not found',
      });
      return;
    }

    if (foodRequest.status !== 'accepted') {
      res.status(400).json({
        status: 'error',
        message: 'This food request is not in accepted state',
      });
      return;
    }

    if (foodRequest.acceptedBy?.toString() !== req.user?._id.toString()) {
      res.status(403).json({
        status: 'error',
        message: 'You are not authorized to complete this request',
      });
      return;
    }

    foodRequest.status = 'completed';
    await foodRequest.save();

    // Notify the food donor via Pusher
    await notificationService.sendNotificationToUser(
      foodRequest.postedBy.toString(),
      'Food Request Completed',
      'Your food donation has been successfully collected',
      {
        requestId: foodRequest._id.toString(),
      }
    );

    res.status(200).json({
      status: 'success',
      data: {
        foodRequest,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const getMyStatistics = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?._id;

    // Get total count
    const totalAccepted = await FoodRequest.countDocuments({
      acceptedBy: userId,
    });

    // Get breakdown by status
    const accepted = await FoodRequest.countDocuments({
      acceptedBy: userId,
      status: 'accepted',
    });

    const completed = await FoodRequest.countDocuments({
      acceptedBy: userId,
      status: 'completed',
    });

    res.status(200).json({
      status: 'success',
      data: {
        totalAccepted,
        byStatus: {
          accepted,
          completed,
        },
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};