import type { IUser } from "../models/user.model";

declare global {
  namespace Express {
    interface Request {
      // user property set by auth middleware
      user?: IUser | { _id?: any; role?: string };
    }
  }
}

export {};
