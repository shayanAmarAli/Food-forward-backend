import { body } from 'express-validator';

export const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required'),
  body('role')
    .isIn(['ngo', 'hotel', 'event', 'personal'])
    .withMessage('Invalid role'),
  body('location')
    .isObject()
    .withMessage('Location must be an object')
    .custom((value) => {
      if (!value.lat || !value.lng) {
        throw new Error('Location must have lat and lng coordinates');
      }
      if (
        typeof value.lat !== 'number' ||
        typeof value.lng !== 'number'
      ) {
        throw new Error('Coordinates must be numbers');
      }
      return true;
    }),
];

export const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const foodRequestValidation = [
  body('foodName').trim().notEmpty().withMessage('Food name is required'),
  body('quantity').trim().notEmpty().withMessage('Quantity is required'),
  body('location')
    .isObject()
    .withMessage('Location must be an object')
    .custom((value) => {
      if (!value.lat || !value.lng) {
        throw new Error('Location must have lat and lng coordinates');
      }
      if (
        typeof value.lat !== 'number' ||
        typeof value.lng !== 'number'
      ) {
        throw new Error('Coordinates must be numbers');
      }
      return true;
    }),
  body('contactNumber')
    .trim()
    .notEmpty()
    .withMessage('Contact number is required'),
];