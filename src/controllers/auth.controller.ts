import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { User } from '../models/user.model';

const signToken = (id: string, role: string, lat: number, lng: number): string => {
  // ensure types for secret and options to match jsonwebtoken's overloads
  const secret: jwt.Secret = (process.env.JWT_SECRET ?? '') as jwt.Secret;
  const options: jwt.SignOptions = {
    // cast to any because SignOptions.expiresIn has a narrow type in @types/jsonwebtoken
    expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any,
  };
  return jwt.sign({ id, role, lat, lng }, secret, options);
};

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, role, location } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        status: 'error',
        message: 'Email already exists',
      });
      return;
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      location: {
        type: 'Point',
        coordinates: [location.lng, location.lat],
      },
    });

    // Generate token with location
      const [lng, lat] = user.location.coordinates;
      const token = signToken(user._id.toString(), user.role as string, lat, lng);

      // Remove password from output in a type-safe way
      const userToReturn = JSON.parse(JSON.stringify(user));
      if (userToReturn.password) delete userToReturn.password;

      res.status(201).json({
        status: 'success',
        token,
        data: {
          user: userToReturn,
        },
      });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Check if email and password exist
    if (!email || !password) {
      res.status(400).json({
        status: 'error',
        message: 'Please provide email and password',
      });
      return;
    }

    // Check if user exists && password is correct
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({
        status: 'error',
        message: 'Incorrect email or password',
      });
      return;
    }

    // Generate token with location
    const [lng, lat] = user.location.coordinates;
    const token = signToken(user._id.toString(), user.role as string, lat, lng);

    // Remove password from output in a type-safe way
    const userToReturn = JSON.parse(JSON.stringify(user));
    if (userToReturn.password) delete userToReturn.password;

    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: userToReturn,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const updateFcmToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fcmToken } = req.body;

    await User.findByIdAndUpdate(req.user?._id, { fcmToken });

    res.status(200).json({
      status: 'success',
      message: 'FCM token updated successfully',
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    // Clear FCM token if needed
    await User.findByIdAndUpdate(req.user?._id, { fcmToken: undefined });

    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully',
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: (error instanceof Error ? error.message : 'An unknown error occurred'),
    });
  }
};