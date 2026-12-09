
import { Schema, model } from "mongoose";

export interface ISecteur {
    code: string;
    label: string;
    isActive: boolean;
}

const secteurSchema = new Schema<ISecteur>(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },

        label: {
            type: String,
            required: true,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export const SecteurModel = model<ISecteur>(
    "Secteur",
    secteurSchema
);
