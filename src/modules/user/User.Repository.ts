
import { BaseRepository } from "../../shared/BaseRepository.js";
import { IUser, UserModel, GeoPoint } from "./User.model.js";
import { Types } from "mongoose";
import {
  InterventionModel,
  InterventionStatus,
} from "../intervention/Intervention.model.js";

export interface ClientSectorStatistics {
  secteur: {
    _id: Types.ObjectId;
    code: string;
    label: string;
    isActive: boolean;
  };
  totalInterventions: number;
  completedInterventions: number;
  averageDelayMinutes: number | null;
}

export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(UserModel);
  }

  public async findByEmail(email: string): Promise<IUser | null> {
    return await this.model
      .findOne({ email: email.toLowerCase().trim() })
      .exec();
  }

  public async findByROle(role: IUser["role"]): Promise<IUser[]> {
    return await this.model.find({ role }).exec();
  }

  public async findByEmailWithPassword(email: string) {
    return this.model
      .findOne({
        email: email.toLowerCase().trim(),
      })
      .select("+password")
      .exec();
  }

  public async reserveTechnician(technicianId: string) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
          isAvailable: true,
        },
        {
          $set: {
            isAvailable: false,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
  }

  public async updateTechnicianLocation(
    technicianId: string,
    location: GeoPoint,
  ) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
        },
        {
          $set: {
            location,
            positionUpdatedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
  }

  public async updateAvailability(
    technicianId: string,
    isAvailable: boolean,
  ) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
        },
        {
          $set: {
            isAvailable,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
  }

  public async getClientStatistics(
    clientId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<ClientSectorStatistics[]> {
    return InterventionModel.aggregate<ClientSectorStatistics>([
      {
        $match: {
          client: new Types.ObjectId(clientId),
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: "$secteur",
          totalInterventions: {
            $sum: 1,
          },
          completedInterventions: {
            $sum: {
              $cond: [
                { $eq: ["$status", InterventionStatus.TERMINEE] },
                1,
                0,
              ],
            },
          },
          averageDelayMinutes: {
            $avg: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", InterventionStatus.TERMINEE] },
                    { $ne: ["$closedAt", null] },
                  ],
                },
                {
                  $divide: [
                    { $subtract: ["$closedAt", "$createdAt"] },
                    60000,
                  ],
                },
                null,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "secteurs",
          localField: "_id",
          foreignField: "_id",
          as: "secteur",
        },
      },
      {
        $unwind: "$secteur",
      },
      {
        $project: {
          _id: 0,
          secteur: {
            _id: "$secteur._id",
            code: "$secteur.code",
            label: "$secteur.label",
            isActive: "$secteur.isActive",
          },
          totalInterventions: 1,
          completedInterventions: 1,
          averageDelayMinutes: 1,
        },
      },
      {
        $sort: {
          "secteur.code": 1,
        },
      },
    ]).exec();
  }
  public async setTechnicianAvailability(
    technicianId: string,
    isAvailable: boolean,
  ) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
          ...(isAvailable ? { isAvailable: false } : {}),
        },
        {
          $set: {
            isAvailable,
          },
        },
        {
          new: true,
        },
      )
      .exec();
  }

}
