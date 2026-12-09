
import { Schema, model, Types } from "mongoose";

export interface GeoPoint {
    type: "Point";
    coordinates: [number, number];
}

export interface ISite {
    name: string;
    address: string;
    client: Types.ObjectId;
    secteur: Types.ObjectId;
    location: GeoPoint;
}

const geoPointSchema = new Schema<GeoPoint>(
    {
        type: {
            type: String,
            enum: ["Point"],
            required: true,
            default: "Point"
        },

        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: (coordinates: number[]) => {
                    return (
                        coordinates.length === 2 &&
                        coordinates[0] >= -180 &&
                        coordinates[0] <= 180 &&
                        coordinates[1] >= -90 &&
                        coordinates[1] <= 90
                    );
                },
                message: "Coordinates must be [longitude, latitude]"
            }
        }
    },
    {
        _id: false
    }
);

const siteSchema = new Schema<ISite>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        client: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        secteur: {
            type: Schema.Types.ObjectId,
            ref: "Secteur",
            required: true
        },

        location: {
            type: geoPointSchema,
            required: true
        }
    },
    {
        timestamps: true
    }
);

export const SiteModel = model<ISite>(
    "Site",
    siteSchema
);
