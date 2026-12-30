
import { Schema, model } from "mongoose";

export type UserRole = "client" | "technicien";

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  telephone:string;
  password: string;
  role: UserRole;
  isAvailable: boolean;
  location?: GeoPoint;
  positionUpdatedAt?: Date;
}

const geoPointSchema = new Schema<GeoPoint>(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
      default: "Point",
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates: number[]) => {
          if (!Array.isArray(coordinates) || coordinates.length !== 2) {
            return false;
          }

          const [longitude, latitude] = coordinates;

          return (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          );
        },
        message: "Invalid GeoJSON coordinates",
      },
    },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    telephone:{
      type:String,
    },
    role: {
      type: String,
      enum: ["client", "technicien"],
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    location: {
      type: geoPointSchema,
      default: undefined,
    },
    positionUpdatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<IUser>("User", userSchema);
