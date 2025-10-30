import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './user.model';

export interface IFoodRequest extends Document {
  _id: Schema.Types.ObjectId;
  foodName: string;
  quantity: string;
  location: {
    type: string;
    coordinates: number[];
  };
  contactNumber: string;
  status: 'available' | 'accepted' | 'completed';
  postedBy: IUser['_id'];
  acceptedBy?: IUser['_id'];
}

const foodRequestSchema = new Schema<IFoodRequest>(
  {
    foodName: {
      type: String,
      required: [true, 'Please provide the food name'],
      trim: true,
    },
    quantity: {
      type: String,
      required: [true, 'Please provide the quantity'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    contactNumber: {
      type: String,
      required: [true, 'Please provide a contact number'],
    },
    status: {
      type: String,
      enum: ['available', 'accepted', 'completed'],
      default: 'available',
    },
    postedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    acceptedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Create geospatial index on location
foodRequestSchema.index({ location: '2dsphere' });

export const FoodRequest = mongoose.model<IFoodRequest>('FoodRequest', foodRequestSchema);