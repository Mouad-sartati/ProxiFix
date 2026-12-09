
import { Schema, model, Types } from "mongoose";
import { GeoPoint } from "../site/Site.model.js";

export enum InterventionStatus {
  A_PRENDRE_EN_CHARGE = "a_prendre_en_charge",
  AFFECTEE = "affectee",
  EN_COURS = "en_cours",
  TERMINEE = "terminee",
}

export interface IInterventionNote {
  author: Types.ObjectId;
  content: string;
  createdAt: Date;
}

export interface IInterventionHistory {
  status: InterventionStatus;
  actor: Types.ObjectId;
  date: Date;
}

export interface IIntervention {
  title: string;
  description: string;

  site: Types.ObjectId;
  client: Types.ObjectId;
  secteur: Types.ObjectId;

  location: GeoPoint;

  status: InterventionStatus;
  technician?: Types.ObjectId;

  notes: IInterventionNote[];
  history: IInterventionHistory[];

  closedAt?: Date;
}

const noteSchema = new Schema<IInterventionNote>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 1000,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true },
);

const historySchema = new Schema<IInterventionHistory>(
  {
    status: {
      type: String,
      enum: Object.values(InterventionStatus),
      required: true,
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const interventionSchema = new Schema<IIntervention>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    site: {
      type: Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    secteur: {
      type: Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },
    location: {
      type: new Schema<GeoPoint>(
        {
          type: {
            type: String,
            enum: ["Point"],
            required: true,
          },
          coordinates: {
            type: [Number],
            required: true,
          },
        },
        { _id: false },
      ),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(InterventionStatus),
      default: InterventionStatus.A_PRENDRE_EN_CHARGE,
      required: true,
    },
    technician: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    history: {
      type: [historySchema],
      default: [],
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

interventionSchema.index({ location: "2dsphere" });

export const InterventionModel = model<IIntervention>(
  "Intervention",
  interventionSchema,
);
