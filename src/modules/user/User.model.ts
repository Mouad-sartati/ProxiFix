
import { Schema, model } from "mongoose";

export type UserRole = "client" | "technicien";

export interface GeoPoint {
    type: "Point";
    coordinates: [number, number];
}

export interface IUser {
    _id:string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isAvailable: boolean;
    location?: GeoPoint;
    positionUpdatedAt?: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: ["client", "technicien"],
            required: true
        },
        isAvailable: {
            type: Boolean,
            default: false
        },
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },
            coordinates: {
                type: [Number]
            }
        },
        positionUpdatedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

export const UserModel = model<IUser>("User", userSchema);
 